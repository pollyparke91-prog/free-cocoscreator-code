import { _decorator, Node } from 'cc';
import BaseView from '../../../../../../extensions/app/assets/base/BaseView';
import { app } from 'db://assets/app/app';
import { FailDialog } from './expansion/FailDialog';
import { miniSDK } from 'db://pkg/@gamex/cc-minisdk';
const { ccclass, property } = _decorator;
@ccclass('PopResult')
export class PopResult extends BaseView {
    @property(Node)
    noTimeNode: Node;
    @property(Node)
    failNode: Node;
    @property(Node)
    ShouChangDialogNode: Node;
    @property(Node)
    SuccessDialog: Node = null;
    @property(Node)
    TiLiDialog: Node = null;

        
    // 初始化的相关逻辑写在这
    onLoad() {
        app.manager.event.on("ShowRestartDialog", this.showRestart, this);
    }

    // 界面打开时的相关逻辑写在这(onShow可被多次调用-它与onHide不成对)
    onShow(params: any) {
        if(params){
            if(params.noTime){
                // this.noTimeNode.active = true;
                this.failNode.active = false;
                this.ShouChangDialogNode.active = false;
                this.SuccessDialog.active = false;
                this.TiLiDialog.active = false;
                app.manager.globaldata.showPopupAnimation(this.noTimeNode, 0.3, 0.2);
            }
           
            if(params.ShouChangDialog){
                this.failNode.active = false;
                this.noTimeNode.active = false;

                // this.ShouChangDialogNode.active = true;
                this.SuccessDialog.active = false;
                this.TiLiDialog.active = false;

                // 等级完成
                app.manager.globaldata.showPopupAnimation(this.ShouChangDialogNode, 0.3, 0.2);
            }
            if(params.isWin){
                this.failNode.active = false;
                this.noTimeNode.active = false;

                this.ShouChangDialogNode.active = false;
                // this.SuccessDialog.active = true;
                this.TiLiDialog.active = false;
                // 等级完成
                app.manager.globaldata.showPopupAnimation(this.SuccessDialog, 0.3, 0.2);


                //判断是不是每日挑战
                if(params.dailyChallenge){
                    app.manager.globaldata.showPopupAnimation([
                        this.SuccessDialog.getChildByName('title'),
                        this.SuccessDialog.getChildByName('imgBg'),
                        this.SuccessDialog.getChildByName('Share'),
                        this.SuccessDialog.getChildByName('backLevel')
                    ], 0.3, 0.2);
                }else{
                    app.manager.globaldata.showPopupAnimation([
                        this.SuccessDialog.getChildByName('title'),
                        this.SuccessDialog.getChildByName('imgBg'),
                        this.SuccessDialog.getChildByName('Share'),
                        this.SuccessDialog.getChildByName('Next')
                    ], 0.3, 0.2);
                }

              

                //判断是否需要显示插屏广告
                if(app.store.game.getLevel() > 1){
                    //判断是否需要显示推荐组件
                    if(app.store.game.getLevel() == 2){
                        app.manager.globaldata.showRecommend();
                    }else{
                        //判断是否可以显示插屏广告
                        if(app.manager.globaldata.getCanShowInterAd()){
                            miniSDK.showInterstitialAd();
                        }
                    }
                }
                
            }
            if(params.TiLiDialog){
                this.failNode.active = false;
                this.noTimeNode.active = false;

                this.ShouChangDialogNode.active = false;
                this.SuccessDialog.active = false;
                // this.TiLiDialog.active = true;
                // 体力不足
                app.manager.globaldata.showPopupAnimation(this.TiLiDialog, 0.3, 0.2);
            }

            if(params.isFail){
                // this.failNode.active = true;
                this.noTimeNode.active = false;

                this.ShouChangDialogNode.active = false;
                this.SuccessDialog.active = false;
                this.TiLiDialog.active = false;
                app.manager.globaldata.showPopupAnimation(this.failNode, 0.3, 0.2);
            }
        }
    }

    // 界面关闭时的相关逻辑写在这(已经关闭的界面不会触发onHide)
    onHide(result: undefined) {
        // app.manager.ui.show<PopResult>({name: 'PopResult', onHide:(result) => { 接收到return的数据，并且有类型提示 }})
        return result;
    }

    showRestart(){
        this.failNode.active = true;
        this.noTimeNode.active = false;

    }

    
}