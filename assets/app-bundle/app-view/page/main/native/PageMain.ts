import { _decorator, Label, Node, tween, UIOpacity } from 'cc';
import BaseView from '../../../../../../extensions/app/assets/base/BaseView';
import { IMiniViewNames } from '../../../../../app-builtin/app-admin/executor';
import { bindStore } from 'db://assets/pkg-export/@gamex/cc-store';
import { app } from 'db://assets/app/app';
import { PopSetting } from '../../../pop/setting/native/PopSetting';
const { ccclass, property } = _decorator;
@ccclass('PageMain')
export class PageMain extends BaseView {

    @property({type: Node})
    private settingBtn: Node = null;

    //关卡显示
    @property({type: Label})
    private level: Label = null;


    // 子界面列表，数组顺序为子界面排列顺序
    protected miniViews: IMiniViewNames = [];

    // 初始化的相关逻辑写在这
    onLoad() {
        app.manager.sound.playMusic({
            name:'music/bgm',
            volume:0.7,
            force:false
        });

    }

    // 界面打开时的相关逻辑写在这(onShow可被多次调用-它与onHide不成对)
    onShow(params: any) {
        this.showMiniViews({ views: this.miniViews });

        if (app.manager.globaldata.getDailyChallenge()) {
            // 每日挑战模式下，绑定每日挑战配置
            bindStore(this.level, 'string', () => {
                const today = new Date();
                const month = today.getMonth() + 1;
                const day = today.getDate();
                return month + '月' + day + '日';
            });
        } else {
            // 普通模式下，绑定普通关卡配置
            bindStore(this.level, 'string', () => {
                return '第' + app.store.game.level.toString() + '关';
            });
        }   
        // 绑定设置按钮点击事件
        this.settingBtn.on(Node.EventType.TOUCH_END, this.onClickSetting, this);
    }

    // 界面关闭时的相关逻辑写在这(已经关闭的界面不会触发onHide)
    onHide(result: undefined) {
        // app.manager.ui.show<PageMain>({name: 'PageMain', onHide:(result) => { 接收到return的数据，并且有类型提示 }})
        return result;
    }

    // 设置按钮点击事件
    private onClickSetting() {
        app.manager.ui.show<PopSetting>({name: 'PopSetting', data: {isHome: false}});
    }
}
//源码网站 开vpn全局模式打开 https://web3incubators.com/  //客服联系方式 https://web3incubators.com/kefu.html