import { IStore } from '../../../extensions/app/assets/base/BaseModel';
import { app } from '../../app/app';
import { createStore } from '../../pkg-export/@gamex/cc-store';
// store中只允许在根路径下定义方法，任何变量在外部访问都是readonly
// store类型的引入是借鉴了Web前端框架中全局状态管理的思路，意图是让数据更安全，更可控。同时框架中还提供了数据绑定的扩展包，可以通过pkg的方式安装，实现「数据->视图」的单向绑定。
export default class Game implements IStore<Game> {
    // 将当前实例转成Store
    constructor() { 
       return createStore(this);// return不可忽略
    }
    //体力值
    tili = 5;
    setTiLi(v: number) {
        this.tili = v;
        app.lib.storage.set(app.config.localkey.TILI_KEY, v);
    }
    getTiLi() {
        return this.tili;
    }

    // 最后一次恢复体力的时间戳
    lastRecoveryTimestamp = 0;
    setLastRecoveryTimestamp(v: number) {
        this.lastRecoveryTimestamp = v;
        app.lib.storage.set(app.config.localkey.LAST_RECOVERY_TIMESTAMP_KEY, v);
    }
    getLastRecoveryTimestamp() {
        return this.lastRecoveryTimestamp;
    }


    //关卡
    level = 1;
    setLevel(v: number) {
        this.level = v;
        app.lib.storage.set(app.config.localkey.LEVEL_KEY, v);
    }
    getLevel() {
        return this.level;
    }


    daojishi:string = "";
    setDaoJiShi(v: string) {
        this.daojishi = v;
    }
    getDaoJiShi() {
        return this.daojishi;
    }


    //金币
    gold = 0;
    setGold(v: number) {
        this.gold = v;
        app.lib.storage.set(app.config.localkey.GOLD_KEY, v);
    }
    getGold() {
        return this.gold;
    }

    ShareMsg = "怀旧时光拼图";
    getShareMsg() {
        return this.ShareMsg;
    }

     getRandomImageUrl() {
        const imageUrlList = [
        'https://mmocgame.qpic.cn/wechatgame/YQiaTPeibLH44nBGsIDYCjx0SXXPiceMpEvyj1W77uzx3kviaAtRB4ia9OpZLHRAdD98X/0',
        'https://mmocgame.qpic.cn/wechatgame/s7rMic93nSrGVOPJFtkwmGBkQBoyNXAiaQo5p7P5OKQziablfY8u0aUGb5OacsJibJD4/0',
        'https://mmocgame.qpic.cn/wechatgame/Q2pwfpj2sXunqJYfy1ibibEsVqgXSWG5YFNGB2keuyAKgjg1EtILZpv3Bj4FPziaDJe/0',
        'https://mmocgame.qpic.cn/wechatgame/L3wmaaMsr7P85tMgicnkM4InJwZRvhicfPicdnicatpjcOiarXK5PBsVWxHX7HnG1nOmT/0',
        'https://mmocgame.qpic.cn/wechatgame/yBs8yG3HqqKgUicD7lWTgj2K5rlGLnmqQvlGwU9MCIBt6xJiaRowtK5BzF4Kem5lvN/0',
        'https://mmocgame.qpic.cn/wechatgame/JkmWkodWJpY3OxMuFlvia0cakjezFqCPUY2XYnXHC5x7gicVsu1vgcEGdAPyfY3X35/0'
        ]

        //imageUrl 随机取一个
        const randomIndex = Math.floor(Math.random() * imageUrlList.length);
        return imageUrlList[randomIndex];
    }

}