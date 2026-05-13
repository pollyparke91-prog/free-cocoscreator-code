import { IStore } from '../../../extensions/app/assets/base/BaseModel';
import { app } from '../../app/app';

// 关卡配置接口
export interface LevelConfig {
    imagePath: string;      // 关卡图片路径
    width: number;          // 关卡宽度配置
    height: number;         // 关卡高度配置
    time: number;           // 关卡时间配置
}

// store中只允许在根路径下定义方法，任何变量在外部访问都是readonly
// store类型的引入是借鉴了Web前端框架中全局状态管理的思路，意图是让数据更安全，更可控。同时框架中还提供了数据绑定的扩展包，可以通过pkg的方式安装，实现「数据->视图」的单向绑定。
export default class Level implements IStore<Level> {


    
    // 关卡信息数组
    private readonly levelConfigs: LevelConfig[] = [
        { imagePath: 'lvPic/1', width: 3, height: 3, time: 180 },
        { imagePath: 'lvPic/2', width: 4, height: 4, time: 180 },
        { imagePath: 'lvPic/3', width: 5, height: 5, time: 180 },
        { imagePath: 'lvPic/4', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/5', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/6', width: 6, height: 6, time: 180 },    
        { imagePath: 'lvPic/7', width: 5, height: 5, time: 180 },
        { imagePath: 'lvPic/8', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/9', width: 5, height: 6, time: 180 },
        { imagePath: 'lvPic/10', width: 5, height: 6, time: 180 },
        { imagePath: 'lvPic/11', width: 5, height: 5, time: 180 },
        { imagePath: 'lvPic/12', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/13', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/14', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/15',  width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/16',  width: 6, height: 6, time: 180},
        { imagePath: 'lvPic/17',  width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/18',  width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/19',  width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/20',  width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/21',  width: 6, height: 6, time: 180},
        { imagePath: 'lvPic/22',   width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/23', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/24', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/25', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/26', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/27', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/28', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/29', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/30', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/31', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/32', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/33', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/34', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/35', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/36', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/37', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/38', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/39', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/40', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/41', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/42', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/43', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/44', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/45', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/46', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/47', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/48', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/49', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/50', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/51', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/52', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/53', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/54', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/55', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/56', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/57', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/58', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/59', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/60', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/61', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/62', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/63', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/64', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/65', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/66', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/67', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/68', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/69', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/70', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/71', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/72', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/73', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/74', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/75', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/76', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/77', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/78', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/79', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/80', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/81', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/82', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/83', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/84', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/85', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/86', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/87', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/88', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/89', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/90', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/91', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/92', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/93', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/94', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/95', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/96', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/97', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/98', width: 6, height: 6, time: 180 }, 
        { imagePath: 'lvPic/99', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/100', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/101', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/102', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/103', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/104', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/105', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/106', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/107', width: 6, height: 6, time: 180 }, 
        { imagePath: 'lvPic/108', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/109', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/110', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/111', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/112', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/113', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/114', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/115', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/116', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/117', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/118', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/119', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/120', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/121', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/122', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/123', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/124', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/125', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/126', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/127', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/128', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/129', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/130', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/131', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/132', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/133', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/134', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/135', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/136', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/137', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/138', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/139', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/140', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/141', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/142', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/143', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/144', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/145', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/146', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/147', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/148', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/149', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/150', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/151', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/152', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/153', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/154', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/155', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/156', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/157', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/158', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/159', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/160', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/161', width: 6, height: 6, time: 180 },
        { imagePath: 'lvPic/162', width: 6, height: 6, time: 180 }
    ];
    // 获取当前关卡的配置信息
    getCurrentLevelConfig(): LevelConfig {
        return this.levelConfigs[app.store.game.level - 1];
    }
    
    // 获取关卡总数
    getTotalLevels(): number {
        return this.levelConfigs.length;
    }

    //获取指定关卡的配置信息
    getLevelConfig(level: number): LevelConfig {
        return this.levelConfigs[level - 1];
    }


    //每日挑战的配置信息
    getDailyChallengeConfig(): LevelConfig {
        // 从本地存储获取当前每日挑战进度
        let progress = app.lib.storage.get(app.config.localkey.DAILY_CHALLENGE_PROGRESS_KEY) || 0;
        
        // 如果进度大于等于配置长度，重新从第一天开始
        if (progress >= this.dailyChallengeConfig.length) {
            progress = 0;
        }
        
        // 返回对应进度的配置
        return this.dailyChallengeConfig[progress];
    }

    //获取已经通过的每日挑战关卡配置，只返回当天通过的
    getPassedDailyChallengeConfig(): LevelConfig | null {
        // 检查当天是否已经完成每日挑战
        if (this.hasCompletedDailyChallengeToday()) {
            // 如果已完成，返回当天实际通过的关卡配置
            // 因为完成挑战后进度会+1，所以实际通过的是当前进度的前一个关卡
            let progress = this.getDailyChallengeProgress();
            // 处理进度为0的情况（此时实际通过的是最后一个关卡）
            const passedIndex = progress > 0 ? progress - 1 : this.dailyChallengeConfig.length - 1;
            return this.dailyChallengeConfig[passedIndex];
        }
        // 如果未完成，返回null
        return null;
    }

    // 获取每日挑战进度
    getDailyChallengeProgress(): number {
        return app.lib.storage.get(app.config.localkey.DAILY_CHALLENGE_PROGRESS_KEY) || 0;
    }
    
    // 记录每日挑战进度
    setDailyChallengeProgress(progress: number): void {
        app.lib.storage.set(app.config.localkey.DAILY_CHALLENGE_PROGRESS_KEY, progress);
    }

    // 检查当天是否已经完成每日挑战
    hasCompletedDailyChallengeToday(): boolean {
        // 使用getDay方法获取当天数据，自动处理日期变化
        const completed = app.lib.storage.getDay(app.config.localkey.DAILY_CHALLENGE_COMPLETED_KEY);
        return completed === true;
    }

    // 标记当天已完成每日挑战
    completeDailyChallenge(): void {
        // 使用setDay方法设置当天数据，自动处理日期变化
        app.lib.storage.setDay(app.config.localkey.DAILY_CHALLENGE_COMPLETED_KEY, true);
        
        // 同时更新进度（进入下一关）
        let progress = this.getDailyChallengeProgress() + 1;
        if (progress > this.dailyChallengeConfig.length) {
            progress = 1;
        }
        this.setDailyChallengeProgress(progress);
    }
    //每日挑战的levelConfigs额外配置
    private readonly dailyChallengeConfig: LevelConfig[] = [
        { imagePath: 'dailyChallenge/1',  width: 8, height: 8, time: 360 },
        { imagePath: 'dailyChallenge/2',  width: 8, height: 8, time: 360 },
        { imagePath: 'dailyChallenge/3',  width: 8, height: 8, time: 360 },
        { imagePath: 'dailyChallenge/4',  width: 8, height: 8, time: 360 },
        { imagePath: 'dailyChallenge/5',  width: 8, height: 8, time: 360 },
        { imagePath: 'dailyChallenge/6',  width: 8, height: 8, time: 360 },
        { imagePath: 'dailyChallenge/7',  width: 8, height: 8, time: 360 },
        { imagePath: 'dailyChallenge/8',  width: 8, height: 8, time: 360 },
        { imagePath: 'dailyChallenge/9',  width: 8, height: 8, time: 360 },
        { imagePath: 'dailyChallenge/10',  width: 8, height: 8, time: 360 }
        
    ]
}