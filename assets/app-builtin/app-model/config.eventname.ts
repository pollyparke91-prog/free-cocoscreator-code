import { IModel } from '../../../extensions/app/assets/base/BaseModel';
// config中不能定义任何方法, 任何变量在外部访问都是readonly
// 如果config中的内容是服务器下发的，可以使用Object.assign覆盖config中的内容
export default class Eventname implements IModel<Eventname> {

    // 关卡改变
    public onLevelChanged = 'onLevelChanged';

    // 重新开始
    public restart = 'restart';

   
    //恢复时间
    public timeAdd = 'timeAdd';
    // 恢复生命值
    public startGameDaoJiShi = 'startGameDaoJiShi';

   
    // 引导
    public showGuideOne = 'showGuideOne';
   

    // 暂停倒计时
    public pauseCountDown = 'pauseCountDown';
    // 恢复倒计时
    public resumeCountDown = 'resumeCountDown';

    // 设置时间
    public timeSet = 'timeSet';

    //提示
    public DaoJuTipUse = 'DaoJuTipUse';

}