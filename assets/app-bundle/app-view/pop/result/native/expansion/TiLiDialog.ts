import { _decorator, Component, Node } from 'cc';
import { app } from 'db://assets/app/app';
import { miniSDK } from 'db://pkg/@gamex/cc-minisdk';
const { ccclass, property } = _decorator;

@ccclass('TiLiDialog')
export class TiLiDialog extends Component {

    @property(Node)
    CloseNode: Node;
    @property(Node)
    AdNode: Node;
    start() {
        this.CloseNode.on(Node.EventType.TOUCH_END, this.CloseDialog, this);
        this.AdNode.on(Node.EventType.TOUCH_END, this.AddTiLi, this);
    }

    //关闭弹窗
    CloseDialog() {
        app.manager.globaldata.hidePopupAnimation(this.node, 0.3).then(() => {
            app.manager.ui.show({name: 'PageHome'});
            app.manager.ui.hide({name: 'PopResult'});
        }); 
    }
    //添加体力
    AddTiLi() {
        miniSDK.showRewardedVideoAd({
            onClose: (success) => {
                if(!success){
                    app.manager.ui.showToast("广告未播放完成");
                    app.manager.sound.resumeMusic();
                    return;
                }
                app.store.game.setTiLi(app.store.game.getTiLi() + 2);
                app.manager.event.emit(app.config.eventname.restart);
                app.manager.ui.hide({name: 'PopResult'});
                app.manager.sound.resumeMusic();
            },
            onError: () => {
                app.manager.ui.showToast("广告播放失败");
                app.manager.sound.resumeMusic();
            }
        })
        
    }
}


