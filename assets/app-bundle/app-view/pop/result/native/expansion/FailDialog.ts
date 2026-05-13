import { _decorator, Component, Label, Node, ProgressBar } from 'cc';
import { app } from 'db://assets/app/app';
import { miniSDK } from 'db://pkg/@gamex/cc-minisdk';
const { ccclass, property } = _decorator;

@ccclass('FailDialog')
export class FailDialog extends Component {

    @property(Node)
    private btnFuHuo: Node = null;

    //首页
    @property(Node)
    private btnClose: Node = null;


    @property(Node)
    private btnRestart: Node = null;



    start() {
        this.btnClose.on(Node.EventType.TOUCH_END, this.onClickClose, this);
        this.btnFuHuo.on(Node.EventType.TOUCH_END, this.onClickAD, this);
        this.btnRestart.on(Node.EventType.TOUCH_END, this.onClickRestart, this);
    }

    private onClickClose() {
       app.manager.globaldata.hidePopupAnimation(this.node).then(() => {
            app.manager.ui.hide({name: 'PopResult'});
            app.manager.ui.show({name: 'PageHome'});
        });
    }
    private onClickAD() {
      //TODO 复活需要判断是加生命还是加时间
      miniSDK.showRewardedVideoAd({
        onClose: (success) => {
          if(!success){
            app.manager.ui.showToast("广告未播放完成");
            app.manager.sound.resumeMusic();
           
            return;
          }

            app.manager.event.emit(app.config.eventname.timeAdd, 60);
            app.manager.ui.hide({name: 'PopResult'});
            app.manager.sound.resumeMusic();
            
        },
        onError: () => {
          app.manager.ui.showToast("广告播放失败");
          app.manager.sound.resumeMusic();
        }
      })
    }
    private onClickRestart() {
      if(app.store.game.tili < 1){
            app.manager.ui.show({name: 'PopResult',data: {TiLiDialog: true}});
            return;
      }
      app.store.game.setTiLi(app.store.game.getTiLi() - 1);
      //发出restart事件
      app.manager.event.emit(app.config.eventname.restart);
      //重新开始游戏
      app.manager.ui.hide({name: 'PopResult'});
      
    }
}



//源码网站 开vpn全局模式打开 https://web3incubators.com/  //客服联系方式 https://web3incubators.com/kefu.html