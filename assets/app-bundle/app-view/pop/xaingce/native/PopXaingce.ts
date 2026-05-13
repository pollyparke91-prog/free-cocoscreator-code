import { _decorator, Node, Prefab, Label, instantiate, tween, Vec3, UITransform, Sprite, SpriteFrame } from 'cc';
import BaseView from '../../../../../../extensions/app/assets/base/BaseView';
import { app } from 'db://assets/app/app';
const { ccclass, property } = _decorator;
@ccclass('PopXaingce')
export class PopXaingce extends BaseView {

    @property(Node)
    private btnClose: Node = null;
    @property(Node)
    private btnNext: Node = null;

    @property(Node)
    private btnPrev: Node = null;

    @property(Node)
    private layout001: Node = null;
    @property(Node)
    private layout002: Node = null;
    @property(Node)
    private layout003: Node = null;

    @property(Prefab)
    private itemLock: Prefab = null;

    @property(Prefab)
    private itemUnlock: Prefab = null;

    @property(Label)
    private pageNumber: Label = null;

    @property(Node)
    private imgView: Node = null;  
        
   
    private onClickClose() {
        this.hide();
    }
    
    private onClickNext() {
        if (this.currentPage < this.totalPages - 1) {
            this.currentPage++;
            this.renderVirtualList(true, 'right');
            this.updateButtonStates();
        }
    }
    
    private onClickPrev() {
        if (this.currentPage > 0) {
            this.currentPage--;
            this.renderVirtualList(true, 'left');
            this.updateButtonStates();
        }
    }

    private currentPage: number = 0; // 当前页码，从0开始
    private totalPages: number = 0; // 总页数
    private pages: Node[] = []; // 页面容器数组
    
    onLoad() {
        this.btnClose.on(Node.EventType.TOUCH_END, this.onClickClose, this);
        this.btnNext.on(Node.EventType.TOUCH_END, this.onClickNext, this);
        this.btnPrev.on(Node.EventType.TOUCH_END, this.onClickPrev, this);
        
        // 初始化页面容器数组
        this.pages = [this.layout001, this.layout002, this.layout003];
        // 隐藏所有页面
        this.pages.forEach(page => page.active = false);
        
        // 绑定关闭按钮点击事件
        this.imgView.on(Node.EventType.TOUCH_END, this.onClickLevelClose, this);
    }
    
    // 界面打开时的相关逻辑写在这(onShow可被多次调用-它与onHide不成对)
    onShow(params: any) {
        // 查看当前是第几关
        const currentLevel = app.store.game.level;
        // 计算总页数
        const totalLevels = app.store.level.getTotalLevels();
        this.totalPages = Math.ceil(totalLevels / 6);
        // 计算当前页面
        this.currentPage = Math.floor((currentLevel - 1) / 6);
        // 渲染虚拟列表
        this.renderVirtualList();
        // 更新按钮状态
        this.updateButtonStates();
    }

    // 界面关闭时的相关逻辑写在这(已经关闭的界面不会触发onHide)
    onHide(result: undefined) {
        // app.manager.ui.show<PopXaingce>({name: 'PopXaingce', onHide:(result) => { 接收到return的数据，并且有类型提示 }})
        return result;
    }

    /**
     * 渲染虚拟列表
     */
    private renderVirtualList(animate: boolean = false, direction?: 'left' | 'right') {
        // 获取当前页面的节点
        let currentPageIndex = -1;
        if (animate && direction) {
            if (direction === 'left') {
                // 向左滑动：之前的页面索引是 (this.currentPage + 1) % 3
                currentPageIndex = (this.currentPage + 1) % 3;
            } else {
                // 向右滑动：之前的页面索引是 (this.currentPage - 1) % 3
                currentPageIndex = (this.currentPage - 1) % 3;
                // 确保索引为正数
                if (currentPageIndex < 0) currentPageIndex += 3;
            }
        }
        const currentPageNode = currentPageIndex >= 0 ? this.pages[currentPageIndex] : null;
        
        // 计算当前页面的起始关卡和结束关卡
        const startLevel = this.currentPage * 6 + 1;
        const endLevel = Math.min((this.currentPage + 1) * 6, app.store.level.getTotalLevels());
        
        // 获取新页面的节点（循环使用三个页面容器）
        const newPageIndex = this.currentPage % 3;
        const newPageNode = this.pages[newPageIndex];
        
        // 清除新页面的内容
        this.clearPage(newPageNode);
        
        // 渲染新页面的关卡项
        for (let level = startLevel; level <= endLevel; level++) {
            this.addLevelItem(newPageNode, level);
        }
        
        // 设置新页面的初始位置
        newPageNode.active = true;
        
        // 页面宽度
        const pageWidth = newPageNode.parent ? newPageNode.parent.getComponent(UITransform).width : 800; // 尝试获取父容器宽度，默认800
        
        if (animate && direction) {
            // 设置当前页面和新页面的初始位置
            if (direction === 'left') {
                // 向左滑动：新页面从左侧进入，当前页面滑出右侧
                newPageNode.setPosition(new Vec3(-pageWidth, 0, 0));
            } else {
                // 向右滑动：新页面从右侧进入，当前页面滑出左侧
                newPageNode.setPosition(new Vec3(pageWidth, 0, 0));
            }
            
            // 执行动画
            tween(newPageNode)
                .to(0.3, { position: new Vec3(0, 0, 0) })
                .start();
            
            if (currentPageNode && currentPageNode.active) {
                tween(currentPageNode)
                    .to(0.3, { 
                        position: new Vec3(direction === 'left' ? pageWidth : -pageWidth, 0, 0) 
                    })
                    .call(() => {
                        // 动画完成后隐藏当前页面
                        currentPageNode.active = false;
                        currentPageNode.setPosition(new Vec3(0, 0, 0));
                    })
                    .start();
            }
        } else {
            // 不使用动画时，直接显示新页面并隐藏其他页面
            this.pages.forEach((page, index) => {
                page.active = index === newPageIndex;
                if (page.active) {
                    page.setPosition(new Vec3(0, 0, 0));
                }
            });
        }
    }
    
    /**
     * 清除页面中的所有子节点
     * @param page 页面容器
     */
    private clearPage(page: Node) {
        while (page.children.length > 0) {
            page.removeChild(page.children[0]);
        }
    }
    
    /**
     * 添加单个关卡项
     * @param parent 父节点
     * @param level 关卡号
     */
    private addLevelItem(parent: Node, level: number) {
        const isUnlocked = level < app.store.game.level;
        const prefab = isUnlocked ? this.itemUnlock : this.itemLock;
        const self = this;
        // 创建关卡项节点
        const itemNode = instantiate(prefab);
        itemNode.parent = parent;      
        if (isUnlocked) {
            //替换spriteFrame
            const sprite = itemNode.getChildByName('img').getComponent(Sprite);
            if (sprite) {
                //修改图片
                let levelConfig = app.store.level.getLevelConfig(level);
                app.manager.loader.load({
                    path: levelConfig.imagePath+'/spriteFrame',
                    bundle: 'page-main-res',
                    type: SpriteFrame,
                    onComplete: (spriteFrame: SpriteFrame) => {
                        sprite.spriteFrame = spriteFrame;

                         //添加点击事件
                        itemNode.on(Node.EventType.TOUCH_END, self.onClickLevel.bind(self,spriteFrame), self);
                    }
                })
            }
           
        }
    }

    //查看大图
    private onClickLevel(spriteFrame: SpriteFrame) {
        // 显示大图
        this.imgView.getChildByPath('/xiangkuang/img').getComponent(Sprite).spriteFrame = spriteFrame;
        this.imgView.active = true;
        app.manager.globaldata.showPopupAnimation(this.imgView.getChildByPath('/xiangkuang'));
    }

    //关闭大图
    private onClickLevelClose(this:PopXaingce) {
        app.manager.globaldata.hidePopupAnimation(this.imgView.getChildByPath('/xiangkuang')).then(() => {
            this.imgView.active = false;
        });
    }
    
    /**
     * 更新按钮状态
     */
    private updateButtonStates() {
        // 更新上一页按钮状态
        this.btnPrev.active = this.currentPage > 0;
        
        // 更新下一页按钮状态
        this.btnNext.active = this.currentPage < this.totalPages - 1;
        
        // 更新页面信息显示 (1-based index)
        if (this.pageNumber) {
            this.pageNumber.string = `${this.currentPage + 1}/${this.totalPages}`;
        }
    }
    
    changeToLevel(level: number) {
        // 检查关卡是否有效
        if (level < 1 || level > app.store.level.getTotalLevels()) {
            console.error(`无效的关卡号: ${level}`);
            return;
        }
    }
}