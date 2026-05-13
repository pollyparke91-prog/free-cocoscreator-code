import { _decorator, instantiate, Label, Node, Prefab, SpriteFrame, sys, TextAsset, tween, v3 } from 'cc';
import BaseManager from '../../../../extensions/app/assets/base/BaseManager';
import { app } from 'db://assets/app/app';
const { ccclass, property } = _decorator;

@ccclass('GlobaldataManager')
export class GlobaldataManager extends BaseManager {


    // [无序] 加载完成时触发
    protected onLoad() {

        // 初始化是否需要新手引导
        this.needGuideOne = app.lib.storage.get(app.config.localkey.NeedGuideOne);
        if (this.needGuideOne == undefined || this.needGuideOne == null) {
            this.needGuideOne = true;
            this.setNeedGuideOne(true);
        }else{
            this.needGuideOne = this.needGuideOne as boolean;
        }
        
        // 初始化是否是新用户
        this.newUser = app.lib.storage.get(app.config.localkey.NewUser);
        if (this.newUser == undefined || this.newUser == null) {
            this.newUser = true;
            this.setNewUser(true);
        }else{
            this.newUser = this.newUser as boolean;
        }
     }

    // [无序] 自身初始化完成, init执行完毕后被调用
    protected onInited() {
       app.manager.event.on(app.config.eventname.restart, this.onRestart, this);
       
        //启动一个定时器
        setTimeout(() => {
            this.setCanShowInterAd(true);
        }, 6 * 60 * 1000);
        
     }

    // [无序] 所有manager初始化完成
    protected onFinished() { 
        console.log("注册回到游戏回调");
        //微信打断播放回调
       
        if(sys.platform != sys.Platform.WECHAT_GAME){
            return;
        }
         //@ts-ignore
        wx.onAudioInterruptionEnd(function() {
            //先暂停
            app.manager.sound.pauseMusic();
            app.manager.sound.resumeMusic();
        })
    }

    // [无序] 初始化manager，在初始化完成后，调用finish方法
    protected init(finish: Function) {

        super.init(finish);        
    }

      // 重新开始游戏
    onRestart() {
        this.setCanClickDragBlock(false);
    }

      //可否点击拖动方块  默认是 false 只有当翻转动画 ok之后才能点击拖动方块
    canClickDragBlock: boolean = false;
    setCanClickDragBlock(v: boolean) {
        this.canClickDragBlock = v;
    }
    getCanClickDragBlock() {
        return this.canClickDragBlock;
    }

    


    //每日挑战
    dailyChallenge: boolean = false;
    setDailyChallenge(v: boolean) {
        this.dailyChallenge = v;
    }
    getDailyChallenge() {
        return this.dailyChallenge;
    }





    needGuideOne: boolean = false;
    setNeedGuideOne(v: boolean) {
        this.needGuideOne = v;
        app.lib.storage.set(app.config.localkey.NeedGuideOne, v);
    }
    getNeedGuideOne() {
        return app.lib.storage.get(app.config.localkey.NeedGuideOne) as boolean;
    }


    newUser: boolean = false;
    setNewUser(v: boolean) {
        this.newUser = v;
        app.lib.storage.set(app.config.localkey.NewUser, v);
    }
    getNewUser() {
        return app.lib.storage.get(app.config.localkey.NewUser) as boolean;
    }

     /**
    *  推荐组件参考代码
    *  核心由 pageManager实例 + openlink值 决定活动，开发者可根据下方代码自行适配
    */
    private recommendPageManager: any = null;
    /**
    *  游戏内提前加载推荐组件数据
    */
    public async loadRecommend() {
        //@ts-ignore
        if (!wx.createPageManager) {
            return;
        }
        //@ts-ignore
        this.recommendPageManager = wx.createPageManager();
        await this.recommendPageManager.load({
            openlink: 'TWFRCqV5WeM2AkMXhKwJ03MhfPOieJfAsvXKUbWvQFQtLyyA5etMPabBehga950uzfZcH3Vi3QeEh41xRGEVFw', // 推荐组件OPENLINK常量，直接复制即可，无需理解含义
        });
    }

    /**
    *  拉起推荐组件
    */
    public async showRecommend() {
        console.log("showRecommend");
        if (!this.recommendPageManager) {
            await this.loadRecommend();
        }
        return await this.recommendPageManager.show();
    }

    

    canShowInterAd: boolean = false;
    setCanShowInterAd(v: boolean) {
        this.canShowInterAd = v;
    }
    getCanShowInterAd() {
        return this.canShowInterAd;
    }

    //当前关卡图片
    currentLevelImage: SpriteFrame = null;
    setCurrentLevelImage(v: SpriteFrame) {
        this.currentLevelImage = v;
    }
    getCurrentLevelImage() {
        return this.currentLevelImage;
    }


     /**
     * 通用弹窗显示动画 - 从缩放0.8到1.0，带有弹性效果
     * @param targetNode 目标节点
     * @param duration 动画持续时间（默认0.3秒）
     * @returns Promise对象，动画完成后resolve
     */
    public showPopupAnimation(targetNode: Node | Node[], duration: number = 0.3, interval: number = 0.15): Promise<void> {
        // 检查节点是否有效
        if (!targetNode) {
            return Promise.resolve();
        }
        
        // 如果是单个节点，直接调用单个动画
        if (targetNode instanceof Node) {
            return this.playSinglePopupAnimation(targetNode, duration);
        }
        
        // 如果是节点数组，按顺序执行动画
        return this.playSequentialPopupAnimation(targetNode, duration, interval);
    }
    
    /**
     * 播放单个节点的弹窗动画
     * @param targetNode 目标节点
     * @param duration 动画持续时间
     * @returns Promise对象，动画完成后resolve
     */
    private playSinglePopupAnimation(targetNode: Node, duration: number): Promise<void> {
        return new Promise<void>((resolve) => {
            // 检查节点是否有效
            if (!targetNode) {
                resolve();
                return;
            }
            
            // 保存当前节点的活动状态
            const wasActive = targetNode.active;
            // 先将节点缩放到0.8
            targetNode.scale = v3(0.8, 0.8, 1);
            // 确保节点可见以便执行动画
            targetNode.active = true;
            
            // 使用tween创建缩放动画序列
            tween(targetNode)
                .to(duration * 0.7, { scale: v3(1.05, 1.05, 1) }, { easing: 'backOut' })
                .to(duration * 0.3, { scale: v3(1, 1, 1) }, { easing: 'quadOut' })
                .call(() => {
                    // 动画完成回调
                    resolve();
                })
                .start();
        });
    }
    
    /**
     * 按顺序播放多个节点的弹窗动画
     * @param nodeList 目标节点数组
     * @param duration 单个动画持续时间
     * @param interval 动画间隔时间
     * @returns Promise对象，所有动画完成后resolve
     */
    private playSequentialPopupAnimation(nodeList: Node[], duration: number, interval: number): Promise<void> {
        return new Promise<void>(async (resolve) => {
            if (!nodeList || nodeList.length === 0) {
                resolve();
                return;
            }
            
            // 遍历所有节点，按顺序执行动画
            for (let i = 0; i < nodeList.length; i++) {
                const node = nodeList[i];
                if (node) {
                    // 执行当前节点的动画
                    await this.playSinglePopupAnimation(node, duration);
                    
                    // 如果不是最后一个节点，等待指定的间隔时间
                    if (i < nodeList.length - 1) {
                        await new Promise<void>((intervalResolve) => {
                            setTimeout(() => {
                                intervalResolve();
                            }, interval * 1000);
                        });
                    }
                }
            }
            
            // 所有动画完成
            resolve();
        });
    }

    /** 
     * 通用弹窗消失动画 - 从缩放1.0到0.8，带有弹性效果 
     * @param targetNode 目标节点 
     * @param duration 动画持续时间（默认0.3秒） 
     * @returns Promise对象，动画完成后resolve 
     */ 
    public hidePopupAnimation(targetNode: Node , duration: number = 0.3): Promise<void> {
        return new Promise<void>((resolve) => {
            // 检查节点是否有效
            if (!targetNode) {
                resolve();
                return;
            }
            
            // 确保节点可见以便执行动画
            targetNode.active = true;
            
            // 使用tween创建缩放动画序列
            tween(targetNode)
                .to(duration * 0.3, { scale: v3(1.05, 1.05, 1) }, { easing: 'quadIn' })
                .to(duration * 0.7, { scale: v3(0.8, 0.8, 1) }, { easing: 'backIn' })
                .call(() => {
                    // 动画完成后隐藏节点
                    targetNode.active = false;
                    // 动画完成回调
                    resolve();
                })
                .start();
            });
    }


    /**
     * 呼吸缩放动画
     * @param targetNode 目标节点
     * @param duration 动画持续时间（默认0.3秒）
     * @param scale 缩放比例（默认1.1）
     */
    public breathScaleAnimation(targetNode: Node, duration: number = 1, scale: number = 1.1): void {
        // 检查节点是否有效
        if (!targetNode) {
            return;
        }
        
        // 确保节点可见以便执行动画
        targetNode.active = true;
        
        // 使用tween创建呼吸缩放动画序列
        tween(targetNode)
            .to(duration, { scale: v3(scale, scale, 1) }, { easing: 'quadOut' })
            .to(duration, { scale: v3(1, 1, 1) }, { easing: 'quadIn' }) 
            .union()
            .repeatForever()
            .start();
    }

   

}