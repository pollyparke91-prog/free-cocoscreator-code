import { _decorator, Component, Label, Node, ProgressBar } from 'cc';
import { app } from 'db://assets/app/app';
import { miniSDK } from 'db://pkg/@gamex/cc-minisdk';
const { ccclass, property } = _decorator;

@ccclass('NoTimeDialog')
export class NoTimeDialog extends Component {
    @property(Node)
    private btnClose: Node = null;
    
    @property(Node)
    private btnAd: Node = null;

    
    start() {
        this.btnClose.on(Node.EventType.TOUCH_END, this.onClickClose, this);
        this.btnAd.on(Node.EventType.TOUCH_END, this.onClickAd, this);
    }
    
    private onClickClose() {
        app.manager.event.emit("ShowRestartDialog","NoTime");
    }
    
    private onClickAd() {
        miniSDK.showRewardedVideoAd({
            onClose: (success) => {
                if(!success){
                    app.manager.ui.showToast("广告未播放完成");
                    app.manager.sound.resumeMusic();
                    return;
                }
                app.manager.event.emit(app.config.eventname.timeAdd,60);
                app.manager.ui.hide({name: 'PopResult'});
                app.manager.sound.resumeMusic();
            },
            onError: () => {
                app.manager.ui.showToast("广告播放失败");
                app.manager.sound.resumeMusic();
            }
        });
    }
}


