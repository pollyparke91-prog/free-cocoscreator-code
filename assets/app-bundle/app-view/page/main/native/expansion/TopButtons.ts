import { _decorator, Button, Component, director, log, Node, Sprite, SpriteFrame } from 'cc';
import { Stage } from './Stage';
import { app } from 'db://assets/app/app';
import { miniSDK } from 'db://pkg/@gamex/cc-minisdk';
const { ccclass, property } = _decorator;

@ccclass('TopButtons')
export class TopButtons extends Component {


    @property(Button)
    sleepTime: Button = null;



    @property(Button)
    tipBtn: Button = null;

    @property(Button)
    seeAllImageBtn: Button = null;

    @property(Stage)
    stage: Stage = null;

    @property(Node)
    private originPicParent: Node = null;


    @property(Node)
    private xiayiguan: Node = null;

    @property(Node)
    private shangyiguan: Node = null;


    private _showOriginPic: boolean = false;

    protected onEnable(): void {
       
        this.sleepTime.node.on('click', this.sleepTimeClicked, this);
        this.tipBtn.node.on('click', this.tipBtnClicked, this);
        this.seeAllImageBtn.node.on('click', this.seeAllImageBtnClicked, this);

        this.originPicParent.on(Node.EventType.TOUCH_END, this.onClickOriginPic, this);
        this.xiayiguan.on(Node.EventType.TOUCH_END, this.onClickXiayiguan, this);
        this.shangyiguan.on(Node.EventType.TOUCH_END, this.onClickShangyiguan, this);

        app.manager.event.on(app.config.eventname.restart, this.onRestart, this);
        
    }
    onRestart(){
        this._showOriginPic = false;
        this.seeAllImageBtn.node.getChildByName('img_ad').active = true;
        this.originPicParent.active = false;
    }

    protected onDisable(): void {
        
        this.sleepTime.node.off('click', this.sleepTimeClicked, this);
        this.tipBtn.node.off('click', this.tipBtnClicked, this);
        this.seeAllImageBtn.node.off('click', this.seeAllImageBtnClicked, this);
        this.xiayiguan.off(Node.EventType.TOUCH_END, this.onClickXiayiguan, this);
        this.shangyiguan.off(Node.EventType.TOUCH_END, this.onClickShangyiguan, this);  
    }



    sleepTimeClicked() {
        //暂停倒计时
        app.manager.event.emit(app.config.eventname.pauseCountDown);
        miniSDK.showRewardedVideoAd({
            onClose(success) {
                if (success) {
                    //成功
                     //停止倒计时1分钟 - 改为+60秒
                     app.manager.event.emit(app.config.eventname.timeAdd, 60);
                     //恢复倒计时
                    app.manager.event.emit(app.config.eventname.resumeCountDown);
                     app.manager.sound.playDefaultMusic();
                    return;
                }
                //失败
                app.manager.ui.showToast('广告播放失败');
                //恢复倒计时
                    app.manager.event.emit(app.config.eventname.resumeCountDown);
  
            },
            onError() {
                app.manager.ui.showToast('广告加载失败');
                //恢复倒计时
                    app.manager.event.emit(app.config.eventname.resumeCountDown);
                     app.manager.sound.playDefaultMusic();
            },
        })
       
    }

    tipBtnClicked() {
         //暂停倒计时
        app.manager.event.emit(app.config.eventname.pauseCountDown);
        const self = this;
        miniSDK.showRewardedVideoAd({
            onClose(success) {
                if (success) {
                    //延迟0.5秒触发事件
                    self.scheduleOnce(() => {
                        app.manager.event.emit(app.config.eventname.DaoJuTipUse);
                        //恢复倒计时
                        app.manager.event.emit(app.config.eventname.resumeCountDown);
                         app.manager.sound.resumeMusic();
                    }, 0.5);    
                    return;
                }
                //失败
                app.manager.ui.showToast('广告播放失败');
                //恢复倒计时
                    app.manager.event.emit(app.config.eventname.resumeCountDown);
                     app.manager.sound.resumeMusic();
            },
            onError() {
                app.manager.ui.showToast('广告加载失败');
                //恢复倒计时
                    app.manager.event.emit(app.config.eventname.resumeCountDown);
                     app.manager.sound.resumeMusic();
            },
        })
        // this.stage.showTip();
    }

    seeAllImageBtnClicked() {
       
        const self = this;
        if (this._showOriginPic) {
            this.originPicParent.getChildByName('originPic').getComponent(Sprite).spriteFrame = app.manager.globaldata.getCurrentLevelImage();
                    
            app.manager.globaldata.showPopupAnimation(this.originPicParent);
            return;
        }
        //要看广告
        //暂停倒计时
        app.manager.event.emit(app.config.eventname.pauseCountDown);
        miniSDK.showRewardedVideoAd({
            onClose(success) {
                if (success) {
                    self.originPicParent.getChildByName('originPic').getComponent(Sprite).spriteFrame = app.manager.globaldata.getCurrentLevelImage();
                    app.manager.globaldata.showPopupAnimation(self.originPicParent);
                    self.seeAllImageBtn.node.getChildByName('img_ad').active = false;
                    self._showOriginPic = true;
                    //恢复倒计时
                    app.manager.event.emit(app.config.eventname.resumeCountDown);
                     app.manager.sound.resumeMusic();
                    return;
                }
                //失败
                app.manager.ui.showToast('广告播放失败');
                //恢复倒计时
                app.manager.event.emit(app.config.eventname.resumeCountDown);
                app.manager.sound.resumeMusic();
            },
            onError() {
                app.manager.ui.showToast('广告加载失败');
                //恢复倒计时
                    app.manager.event.emit(app.config.eventname.resumeCountDown); 
                     app.manager.sound.resumeMusic();  
            },
        })
        this._showOriginPic = false;

        
    }

    onClickOriginPic() {

        this.originPicParent.active = !this.originPicParent.active;
    }

    onClickXiayiguan() {
        log('下一关');
        if (app.store.game.level >= app.store.level.getTotalLevels()) {
            app.manager.ui.showToast('已到最后一关');
            return;
        }
        app.store.game.setLevel(app.store.game.level + 1);
        app.manager.event.emit(app.config.eventname.restart);
    }

    onClickShangyiguan() {
        log('上一关');
        if (app.store.game.level <= 1) {
            app.manager.ui.showToast('已到第一关');
            return;
        }
        app.store.game.setLevel(app.store.game.level - 1);
        app.manager.event.emit(app.config.eventname.restart);
    }



    
}



//源码网站 开vpn全局模式打开 https://web3incubators.com/  //客服联系方式 https://web3incubators.com/kefu.html