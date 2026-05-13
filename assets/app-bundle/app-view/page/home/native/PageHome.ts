import { _decorator, Label, Node, Sprite, SpriteFrame } from 'cc';
import BaseView from '../../../../../../extensions/app/assets/base/BaseView';
import { IMiniViewNames } from '../../../../../app-builtin/app-admin/executor';
import { bindStore } from 'db://assets/pkg-export/@gamex/cc-store';
import { app } from 'db://assets/app/app';
import { ShouChangDialog } from '../../../pop/result/native/expansion/ShouChangDialog';
import { miniSDK } from 'db://pkg/@gamex/cc-minisdk';
const { ccclass, property } = _decorator;
@ccclass('PageHome')
export class PageHome extends BaseView {
    // 子界面列表，数组顺序为子界面排列顺序
    protected miniViews: IMiniViewNames = [];

    @property(Node)
    private btnStart: Node = null;

    @property(Label)
    private tili: Label = null;

    @property(Label)
    private level: Label = null;

    @property(Node)
    private settingBtn: Node = null;

    @property(Node)
    private btnShare: Node = null;

    @property(Node)
    private btnShouChang: Node = null;

    @property(Node)
    private btnXiangCe: Node = null;

    @property(Node)
    private btnBeiBao: Node = null;

    //每日挑战按钮
    @property(Node)
    private btnDailyChallenge: Node = null;

    @property(Node)
    private dailyImage: Node = null;

    @property(Sprite)
    private dailyImageSource: Sprite = null;


    // 初始化的相关逻辑写在这
    onLoad() {
        bindStore(this.tili, 'string', () => {
            return app.store.game.tili.toString();
        });
        bindStore(this.level, 'string', () => {
            return '第' + app.store.game.level.toString() + '关';
        });

        app.manager.sound.playMusic({
            name:'music/bgm',
            volume:0.7,
            force:false
        });

        //给开始按钮做呼吸缩放动画
        app.manager.globaldata.breathScaleAnimation(this.btnStart, 1, 1.1);
    }

    // 点击设置按钮
    private onClickSetting() {
        app.manager.ui.show({name: 'PopSetting', data: {isHome: true}});
    }

    // 界面打开时的相关逻辑写在这(onShow可被多次调用-它与onHide不成对)
    onShow(params: any) {
        this.showMiniViews({ views: this.miniViews });
        this.dailyImage.active = false;

        this.btnStart.on(Node.EventType.TOUCH_END, this.onClickStart, this);
        this.settingBtn.on(Node.EventType.TOUCH_END, this.onClickSetting, this);
        this.btnShare.on(Node.EventType.TOUCH_END, this.onClickShare, this);
        this.btnShouChang.on(Node.EventType.TOUCH_END, this.onClickShouChang, this);
        this.btnXiangCe.on(Node.EventType.TOUCH_END, this.onClickXiangCe, this);
        this.btnBeiBao.on(Node.EventType.TOUCH_END, this.onClickBeiBao, this);
        this.btnDailyChallenge.on(Node.EventType.TOUCH_END, this.onClickDailyChallenge, this);

        this.dailyImage.on(Node.EventType.TOUCH_END, this.closeDailyImage, this);
    }

    // 界面关闭时的相关逻辑写在这(已经关闭的界面不会触发onHide)
    onHide(result: undefined) {
        // app.manager.ui.show<PageHome>({name: 'PageHome', onHide:(result) => { 接收到return的数据，并且有类型提示 }})
        return result;
    }

    // 关闭每日挑战图片
    private closeDailyImage() {
        app.manager.globaldata.hidePopupAnimation(this.dailyImage);
    }

    private onClickStart() {
        // 检查是否有足够的体力
        if (app.store.game.tili < 1) {
            // app.manager.ui.showToast('体力不足');
            // 展示体力不足的弹窗
            app.manager.ui.show({name: 'PopResult',data: {TiLiDialog: true}});
            return;
        }

        // 消耗1个体力
        app.store.game.setTiLi(app.store.game.tili - 1);
        // 传递每日挑战参数
        app.manager.globaldata.setDailyChallenge(false);
        app.manager.ui.show({name: 'PageMain',data: {DailyChallenge: false}});
    }


    // 点击分享按钮
    private onClickShare() {
        miniSDK.share({
            title: app.store.game.getShareMsg(),
            imageUrl: app.store.game.getRandomImageUrl()
        });
    }

    // 点击使用说明按钮
    private onClickShouChang() {
        app.manager.ui.show({name: 'PopResult',data: {ShouChangDialog: true}});
    }

    // 点击xiangce按钮
    private onClickXiangCe() {
        app.manager.ui.show({name: 'PopXaingce'});
    }

    // 点击beiBao按钮
    private onClickBeiBao() {
        // app.manager.ui.show({name: 'PopBeiBao'});
    }

    // 点击每日挑战按钮
    private onClickDailyChallenge() {
        //判断当前关卡是不是大于5
        if(app.store.game.level <= 5){
            app.manager.ui.showToast('第5关后解锁');
            return;
        }
        //检查是否已完成每日关卡
        if(app.store.level.hasCompletedDailyChallengeToday()){
           
            //获取每日挑战的关卡配置
            let config = app.store.level.getPassedDailyChallengeConfig();
             //修改图片
                    app.manager.loader.load({
                        path: config.imagePath+'/spriteFrame',
                        bundle: 'page-main-res',
                        type: SpriteFrame,
                        onComplete: (spriteFrame: SpriteFrame) => {
                            this.dailyImageSource.spriteFrame = spriteFrame;
                            app.manager.globaldata.showPopupAnimation(this.dailyImage);
                        }
                    })
            return;
        }
        app.manager.globaldata.setDailyChallenge(true);
        app.manager.ui.show({name: 'PageMain',data: {DailyChallenge: true}});
    }
}