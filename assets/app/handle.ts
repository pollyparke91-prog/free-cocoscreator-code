import { game, sys } from 'cc';
import { App } from './app';
import { miniSDK } from '../pkg-export/@gamex/cc-minisdk';

/**
 * ccc除物理引擎等外的基础功能已经准备好了
 */
export function cccReady(app: App) {
    // 为了防止web环境中异常掉帧问题(关键代码在cc.game._pacer._handleRAF中)
    if (sys.isBrowser) {
        // game.frameRate = 100; // 在60、90帧率手机上满帧率运行，120帧率手机上以60帧率运行(可能不够流畅但省电)
        game.frameRate = 200; // 满帧率运行
    }
}

/**
 * ccc全部功能都初始化完毕了
 */
export function cccInited(app: App) {

}

/**
 * app除了用户自定义Manager未加载外，其它都已准备好了
 */
export function appReady(app: App) {

}

/**
 * app全部功能都初始化完毕了
 */
export function appInited(app: App) {
    // 初始化关卡 - 只有在本地存储中没有关卡值时才设置初始值
    const currentLevel = app.lib.storage.get(app.config.localkey.LEVEL_KEY);
    if (currentLevel === null || currentLevel === undefined) {
        app.store.game.setLevel(1);
        console.log('appReady: 初始化关卡为1');
    } else {
        app.store.game.setLevel(currentLevel);
        console.log(`appReady: 发现已存在关卡值: ${currentLevel}`);
    }

    // 分享初始化
    miniSDK.openMenuShare({
        title: app.store.game.getShareMsg(),
        imageUrl: app.store.game.getRandomImageUrl()
    });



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

    // 根据appID获取对应的广告ID
    const getAdConfigByAppID = (appID: string) => {
        // 广告ID配置表，根据不同appID返回不同的广告ID
        const adConfigMap: { [key: string]: { videoID: string, interstitialID: string } } = {
            // 示例配置，实际需要根据项目需求添加
            "wxee1fd4ac06b9fe6b": {
                videoID: "adunit-aa1e9afabbd3d858",
                interstitialID: "adunit-502d6fa9c2fea775"
            },
            "wxa811fe37f26366ce":{
                videoID: "adunit-6663ceff3cac5e11",
                interstitialID: "adunit-58bd4e74547cf5e2"
            }
           
            
        };

        return adConfigMap[appID] || adConfigMap["default"];
    };

    // 初始化广告
    const appID = getAppID();
    const adConfig = getAdConfigByAppID(appID);
    miniSDK.init(adConfig);

}


