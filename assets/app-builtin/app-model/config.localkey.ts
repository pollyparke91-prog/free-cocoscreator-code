import { IModel } from '../../../extensions/app/assets/base/BaseModel';
// config中不能定义任何方法, 任何变量在外部访问都是readonly
// 如果config中的内容是服务器下发的，可以使用Object.assign覆盖config中的内容
export default class Localkey implements IModel<Localkey> {
    //关卡
    public LEVEL_KEY = 'LEVEL_KEY';



    public TILI_KEY = 'TILI_KEY';

    // 最后一次恢复体力的时间戳
    public LAST_RECOVERY_TIMESTAMP_KEY = 'LAST_RECOVERY_TIMESTAMP_KEY';

    //是否需要新手引导
    public NeedGuideOne = 'NeedGuideOne';
    public NeedGuideTwo = 'NeedGuideTwo';

    // 是否是新用户
    public NewUser = 'NewUser';



    
    //金币
    public GOLD_KEY = 'GOLD_KEY';

    //每日挑战进度
    public DAILY_CHALLENGE_PROGRESS_KEY = 'DAILY_CHALLENGE_PROGRESS_KEY';
    //每日挑战当日完成状态
    public DAILY_CHALLENGE_COMPLETED_KEY = 'DAILY_CHALLENGE_COMPLETED_KEY';
}
