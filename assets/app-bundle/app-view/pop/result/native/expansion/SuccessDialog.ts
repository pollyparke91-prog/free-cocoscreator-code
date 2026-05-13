import { _decorator, Button, Component, Label, Node, Sprite, tween } from 'cc';
import { app } from 'db://assets/app/app';
import { miniSDK } from 'db://pkg/@gamex/cc-minisdk';
const { ccclass, property } = _decorator;

@ccclass('SuccessDialog')
export class SuccessDialog extends Component {

    @property(Node)
    private btnNext: Node = null;

    @property(Node)
    private btnBackLevel: Node = null;



    @property(Node)
    private btnShare: Node = null;


    @property(Node)
    private img: Node = null;



    start() {
        this.btnNext.on(Button.EventType.CLICK, this.onClickNext, this);
        this.btnBackLevel.on(Button.EventType.CLICK, this.onClickBackLevel, this);

        this.btnShare.on(Node.EventType.TOUCH_END, this.onClickShare, this);

        this.img.getComponent(Sprite).spriteFrame = app.manager.globaldata.getCurrentLevelImage();
        //判断是否是最后一关
        if (app.store.game.level >= app.store.level.getTotalLevels()) {
            this.btnNext.active = false;
        }else{
            app.store.game.setLevel(app.store.game.level + 1);
        }
        

       
    }

    private onClickNext() {       
       //复用restart事件
       app.manager.event.emit(app.config.eventname.restart);
       app.manager.ui.hide({name: 'PopResult'});
    }
    private onClickShare() {
       //分享游戏
      miniSDK.share({
        title: app.store.game.getShareMsg(),
        imageUrl: app.store.game.getRandomImageUrl()
      });
    }
    private onClickBackLevel() {
        //返回上一关
        app.manager.ui.show({name: 'PageHome'});
        app.manager.ui.hide({name: 'PopResult'});
    }
 
}


