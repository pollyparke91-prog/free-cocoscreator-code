import { AssetManager, Node, ProgressBar, Sprite, SpriteFrame, UIOpacity, _decorator, assetManager, sys } from 'cc';
import BaseAppInit from '../../../extensions/app/assets/base/BaseAppInit';
import { app } from '../../app/app';
import Core from 'db://app/Core';
const { ccclass, property } = _decorator;

@ccclass('AppInit')
export class AppInit extends BaseAppInit {
    @property(Node)
    private logo: Node;

    @property(SpriteFrame)
    private pintuzhenahowan: SpriteFrame;

    @property(SpriteFrame)
    private huaijiu: SpriteFrame;

    @property(SpriteFrame)
    private huaijiushiguang: SpriteFrame;



    private InitList = [
        "page-home-res",
        "page-home",
        "pop-xaingce-res",
        "pop-xaingce",
    ];
    /**
     *  "page-main-res",
        "page-main",
     */
    @property(ProgressBar)
    private progressBar: ProgressBar;

    /**
    * 获得用户资源总量，这里返回几，就需要用户自行调用几次nextInit
    */
    protected getUserAssetNum(): number {
        return this.InitList.length;
    }

    protected onLoad() {
        // 执行初始化操作
        const opacity = this.logo.getComponent(UIOpacity);
        opacity.opacity = 255;
        this.initRes();
        this.initLogo();
    }

    protected onProgress(completed: number, total: number) {
        // 执行进度操作
        console.log(`AppInit进度: ${completed}/${total}`);
        this.progressBar.progress = completed / total;
    }

    private initRes() {
        const self = this;
        const task = Core.inst.lib.task.createAny();
        this.InitList.forEach((item) => {
           task.add(next => {
                self.preloadRes(item).then(() => {
                    // self.progressBar.progress = 0;
                    next();
                })
            });
        });
        task.start();
    }

    protected onFinish() {
        //判断是不是新用户
        if (app.manager.globaldata.newUser) {
            // 是新用户，直接进入第一关
            app.manager.ui.show({name:"PageMain"});
            app.manager.globaldata.setNewUser(false);
        }
        // 执行完成操作
        this.node.destroy();
    }

    private preloadRes(name: string) {
        return new Promise((resolve, reject) => {
        const self = this;
        assetManager.loadBundle(name, (err: Error, bundle: AssetManager.Bundle) => {
            if (err) {
                console.log(err);
                reject(err);
                return;
            }
            bundle.loadDir("", function (finished: number, total: number, item) {
                // self.progressBar.progress = finished / total;
                // console.log(name,finished,total);
            }, function (err, assets) {
                if (err) {
                    console.log(err);
                    reject(err);
                    return;
                }
                resolve(assets); 
                self.nextInit();
            });
        });

        }
        )
    }


    private initLogo() {
        // 获取当前平台的appID
        const getAppID = (): string => {
            //@ts-ignore
            if (sys.platform === sys.Platform.WECHAT_GAME && typeof wx !== 'undefined') {
                //@ts-ignore
                return wx.getAccountInfoSync().miniProgram.appId;
            }
            //@ts-ignore
            if (sys.platform === sys.Platform.BYTEDANCE_GAME && typeof tt !== 'undefined') {
                //@ts-ignore
                return tt.getEnvInfoSync().microapp.appId;
            }
            return "";
        };
        const appID = getAppID();
        if(appID){
            switch(appID){
                case "wxee1fd4ac06b9fe6b":
                    this.logo.getComponent(Sprite).spriteFrame = this.huaijiushiguang;
                    break;
                case "wxa811fe37f26366ce":
                    this.logo.getComponent(Sprite).spriteFrame = this.huaijiu;
                    break;
                case "wx473362dc499de719":
                    this.logo.getComponent(Sprite).spriteFrame = this.pintuzhenahowan;
                    break;
            }
        }
    }
}