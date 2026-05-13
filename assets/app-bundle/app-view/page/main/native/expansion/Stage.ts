import { _decorator, Camera, Component, EventTouch, find, instantiate, log, Node, Prefab, random, Size, Sprite, SpriteFrame, tween, Tween, UITransform, v2, v3, Vec2, Vec3 } from 'cc';
import { Block } from './Block';
import { app } from 'db://assets/app/app';
const { ccclass, property } = _decorator;

/**
 * 拼图游戏舞台管理器
 * 负责方块的生成、布局、拖拽、分组和动画等核心游戏逻辑
 */
@ccclass('Stage')
export class Stage extends Component {
    
    /** 相机组件，用于屏幕坐标转换 */
    @property(Camera)
    camera: Camera = null;

    /** 方块预制体，用于生成拼图方块 */
    @property(Prefab)
    blockPrefab: Prefab = null;

    /** 方块容器，所有生成的方块都将作为其子节点 */
    @property(Node)
    blockContainer: Node = null;

    //特效
    @property(Prefab)
    successTexiaoPrefab: Prefab = null;

    /** 方块间距（水平和垂直方向） */
    space = v2(150, 180);

    /** 关卡图片 */
    private spriteFrame: SpriteFrame = null;

      // 【优化1】 缓存宽和高，避免高频访问 app.store
    private _cachedRows: number = 0;
    private _cachedCols: number = 0;

    /**
     * 根据行列偏移量获取方块位置
     * @param row 行偏移量
     * @param col 列偏移量
     * @returns 位置向量
     */
    getPosByOffsetRowCol(row: number, col: number) {
        return v3(col * this.space.x, -row * this.space.y, 0);
    }
    // 获取舞台宽度（列数）- 直接返回缓存值
    get Width(): number { return this._cachedCols; }
   
    // 获取舞台高度（行数）- 直接返回缓存值
    get Height(): number { return this._cachedRows; }

    
    /** 获取总单元格数量 */
    get TotalCellCount() { return this.Width * this.Height; }
    
    /**
     * 检查行列坐标是否在舞台范围内
     * @param row 行坐标
     * @param col 列坐标
     * @returns 是否在范围内
     */
    isInRange(row: number, col: number) { return row >= 0 && row < this.Height && col >= 0 && col < this.Width; }
    
    /**
     * 根据行列坐标获取索引
     * @param rc 行列坐标数组 [row, col]
     * @returns 索引值，不在范围内返回null
     */
    getIdxByRowCol(rc: number[]) {
        if (this.isInRange(rc[0], rc[1])) {
            return rc[0] * this.Width + rc[1];
        }
        return null;
    }
    
    /**
     * 根据索引获取行列坐标
     * @param idx 索引值
     * @returns 行列坐标数组 [row, col]，从上到下，从左到右
     */
    getRowColPos(idx: number): number[] {
        return [Math.floor(idx / this.Width), idx % this.Width];
    }
    
    /**
     * 根据索引获取位置
     * @param idx 索引值
     * @returns 位置向量
     */
    getPositionByIdx(idx: number) {
        let [row, col] = this.getRowColPos(idx);
        return this.getPositionByRowCol(row, col);
    }
    
    /**
     * 根据行列坐标获取位置
     * @param row 行坐标
     * @param col 列坐标
     * @returns 位置向量
     */
    getPositionByRowCol(row: number, col: number) {
        // 计算中心对齐的位置坐标
        let x = col * this.space.x - this.space.x * this.Width / 2 + this.space.x / 2;
        let y = row * -this.space.y + this.space.y * this.Height / 2 - this.space.y / 2;
        return v3(x, y, 0);
    }
    
    /**
     * 根据位置获取行列坐标
     * @param position 位置向量
     * @returns 行列坐标数组 [row, col]
     */
    getRowColByPos(position: Vec3) {
        let x = Math.floor((position.x + this.space.x * this.Width / 2) / this.space.x);
        let y = this.Height - Math.floor((position.y + this.space.y * this.Height / 2) / this.space.y) - 1;
        return [y, x];
    }
    
    /**
     * 根据位置获取索引
     * @param position 位置向量
     * @returns 索引值，不在范围内返回null
     */
    getIdxByPos(position: Vec3) {
        let [row, col] = this.getRowColByPos(position);
        if (row < 0 || row >= this.Height) return null;
        if (col < 0 || col >= this.Width) return null;
        return this.getIdxByRowCol([row, col]);
    }
    
    /**
     * 获取相邻方块的索引和方向
     * @param posId 当前位置索引
     * @returns 相邻方块信息数组，包含索引和方向
     */
    getAdjoin1(posId: number) {
        let [row, col] = this.getRowColPos(posId);
        let list = [
            { data: [row, col + 1], direction: 0 },  // 右
            { data: [row - 1, col], direction: 1 },  // 上
            { data: [row, col - 1], direction: 2 },  // 左
            { data: [row + 1, col], direction: 3 }   // 下
        ];
        return list.filter(_ => {
            let [row, col] = _.data;
            return row >= 0 && row < this.Height && col >= 0 && col < this.Width;
        }).map(_ => {
            let [row, col] = _.data;
            return { idx: this.getIdxByRowCol([row, col]), direction: _.direction };
        });
    }

    /** 启用组件时，注册触摸事件监听 */
    protected onEnable(): void {
        this.node.on(Node.EventType.TOUCH_START, this.onNodeTouch, this);
        this.node.on(Node.EventType.TOUCH_MOVE, this.onNodeTouch, this);
        this.node.on(Node.EventType.TOUCH_END, this.onNodeTouch, this);
        this.node.on(Node.EventType.TOUCH_CANCEL, this.onNodeTouch, this);
    }

    /** 禁用组件时，移除触摸事件监听 */
    protected onDisable(): void {
        this.node.off(Node.EventType.TOUCH_START, this.onNodeTouch, this);
        this.node.off(Node.EventType.TOUCH_MOVE, this.onNodeTouch, this);
        this.node.off(Node.EventType.TOUCH_END, this.onNodeTouch, this);
        this.node.off(Node.EventType.TOUCH_CANCEL, this.onNodeTouch, this);
    }

    /** 加载组件时，将自身实例挂载到全局对象 */
    protected onLoad(): void {
        //绑定默认camera
        this.camera = find('Canvas/CameraDefault').getComponent(Camera);
        //@ts-ignore
        globalThis.stage = this;
        app.manager.event.on(app.config.eventname.DaoJuTipUse, this.onDaoJuTipUse, this);
        app.manager.event.on(app.config.eventname.restart,this.start,this);
    }

    _needGuide: boolean = false;

    /** 组件开始运行时，启动游戏 */
    start() {

        //根据关卡配置加载对应数据
        let levelConfig = app.store.level.getCurrentLevelConfig();
        //判断是否是每日一关
        if (app.manager.globaldata.getDailyChallenge()) {
            //每日挑战模式下，加载每日挑战数据
            levelConfig = app.store.level.getDailyChallengeConfig();
        } 
         // 【优化1】在此处缓存行列数，后续所有逻辑直接读取，不再访问 app.store
         this._cachedCols = levelConfig.width;
        this._cachedRows = levelConfig.height;
        
        //修改时间
        app.manager.event.emit(app.config.eventname.timeSet, levelConfig.time);

        //判断是否是第一关，且是否需要新手引导
        if (app.store.game.level == 1 && app.manager.globaldata.getNeedGuideOne()) {
            //需要新手引导
            this._needGuide = true;
            
        }else{
            //不需要新手引导
            this._needGuide = false;
            
        }

        //获取container的尺寸
        let containerSize = this.blockContainer.getComponent(UITransform).contentSize;
        //根据尺寸计算每个格子的大小
        this.space.x = containerSize.width / levelConfig.width;
        this.space.y = containerSize.height / levelConfig.height;

        //修改图片
        app.manager.loader.load({
            path: levelConfig.imagePath+'/spriteFrame',
            bundle: 'page-main-res',
            type: SpriteFrame,
            onComplete: (spriteFrame: SpriteFrame) => {
                this.spriteFrame = spriteFrame;
                //设置全局数据
                app.manager.globaldata.setCurrentLevelImage(spriteFrame);
                this.gameStart();
            }
        })

        this._gameStartByUserTouch = false;
        
    }

    /** 下一个分组ID，用于分配新的分组 */
    nextGroupId = 1001;

    /**
     * 游戏开始，初始化舞台和方块
     */
    gameStart() {
        // 清空现有方块
        this.blockContainer.destroyAllChildren();
        //情况blockMAP
        this.blockMap.clear();
        // 生成方块
        this.genBlocks();

        //需要新手引导
        if (this._needGuide) {
            //显示新手引导
            this.disruptForFirst();
            //延迟 1 秒显示新手引导
            setTimeout(() => {
                this.guide();   
            }, 1000);   
        }else{
            // 打乱方块位置
            this.disrupt();
        }
        
        // 计算分组
        this.calcGroup();

        
    }

    /** 方块映射表，保存索引到方块的映射关系 */
    blockMap = new Map<number, Block>();

    /**
     * 生成所有方块
     */
    genBlocks() {
        for (let i = 0; i < this.TotalCellCount; i++) {
            let pos = this.getPositionByIdx(i);
            // 实例化方块
            let blockNode = instantiate(this.blockPrefab);
            //替换spriteFrame
            let sprite = blockNode.getComponent(Sprite);
            sprite.spriteFrame = this.spriteFrame;

            //修改尺寸
            let uiTransform = blockNode.getComponent(UITransform);
            uiTransform.setContentSize(new Size(this.space.x, this.space.y ));

            let block = blockNode.getComponent(Block);
            // 设置方块属性
            block.stage = this;
            block.targetIdx = i;
            block.groupId = i;

            this.blockMap.set(i, block);

            // 添加到容器并设置位置
            blockNode.setParent(this.blockContainer);
            blockNode.setPosition(pos);
            let [r, c] = this.getRowColPos(i);
            block.row = r;
            block.col = c;
            block.refresh();
        }
    }

    /**
     * 打乱方块位置
     */
    disrupt() {
        let blockList = Array.from(this.blockMap.values());
        // 随机排序
        blockList.sort((a, b) => Math.random() - .5);
        // 重新分配位置和索引
        blockList.forEach((block, idx) => {
            block.currentIdx = idx;
            this.blockMap.set(idx, block);
            let pos = this.getPositionByIdx(idx);
            block.node.setPosition(pos);
        });
    }

        /**
   * 优化后的计算分组 (非递归版本)
   * 使用 BFS (广度优先搜索) 一次性找出所有连通分量
   */
  calcGroup() {
    const totalCount = this.TotalCellCount;
    const visited = new Set<number>();
    
    // 记录哪些组ID需要播放合并动画
    const groupsToAnimate = new Set<number>();
    // 标记是否有分组发生了变化
    let hasChange = false;

    // 遍历每一个格子
    for (let i = 0; i < totalCount; i++) {
      if (visited.has(i)) continue;

      // --- 开始一次 BFS 搜索连通块 ---
      const queue: number[] = [i];
      visited.add(i);
      
      const currentGroupBlocks: Block[] = []; // 当前连通分量里的方块
      const oldGroupIds = new Set<number>();  // 记录这些方块原本属于哪些组

      // 当前起始方块
      const startBlock = this.blockMap.get(i);
      if(!startBlock) continue;

      // BFS 循环
      let head = 0;
      while(head < queue.length){
        const curIdx = queue[head++];
        const curBlock = this.blockMap.get(curIdx);
        
        currentGroupBlocks.push(curBlock);
        oldGroupIds.add(curBlock.groupId);

        // 获取当前方块的逻辑行列
        const [r, c] = this.getRowColPos(curIdx);

        // 检查四个方向的邻居
        // 逻辑：如果在逻辑上是相邻的(比如(0,0)和(0,1))，且物理位置也对应，则视为同一组
        
        // 1. 右 (c+1)
        const rightIdx = this.getIdxByRowCol([r, c + 1]);
        if (rightIdx != null && !visited.has(rightIdx)) {
            const rightBlock = this.blockMap.get(rightIdx);
            // 判定条件：行相同，列差1，且当前方块确实在目标位置附近（防止错位合并，虽然拖拽结束检测已保证位置，但双重保险）
            // 这里主要依据你的原始逻辑：判定行列是否吻合
            if (rightBlock.row === curBlock.row && rightBlock.col === curBlock.col + 1) {
                visited.add(rightIdx);
                queue.push(rightIdx);
            }
        }

        // 2. 下 (r+1)
        const downIdx = this.getIdxByRowCol([r + 1, c]);
        if (downIdx != null && !visited.has(downIdx)) {
            const downBlock = this.blockMap.get(downIdx);
            if (downBlock.col === curBlock.col && downBlock.row === curBlock.row + 1) {
                visited.add(downIdx);
                queue.push(downIdx);
            }
        }
        
        // 3. 左 (c-1) - BFS需要查四个方向以防起始点在中间
        const leftIdx = this.getIdxByRowCol([r, c - 1]);
        if (leftIdx != null && !visited.has(leftIdx)) {
            const leftBlock = this.blockMap.get(leftIdx);
            if (leftBlock.row === curBlock.row && leftBlock.col === curBlock.col - 1) {
                visited.add(leftIdx);
                queue.push(leftIdx);
            }
        }

        // 4. 上 (r-1)
        const upIdx = this.getIdxByRowCol([r - 1, c]);
        if (upIdx != null && !visited.has(upIdx)) {
            const upBlock = this.blockMap.get(upIdx);
            if (upBlock.col === curBlock.col && upBlock.row === curBlock.row - 1) {
                visited.add(upIdx);
                queue.push(upIdx);
            }
        }
      }

      // --- BFS 结束，处理这一组 ---
      
      // 如果这一组只有一个方块，且它原本就是独立的，则不做处理
      // 如果 oldGroupIds 大于 1，说明合并了不同的组，或者组ID发生了变化
      if (currentGroupBlocks.length > 1) {
        // 使用所有方块中最小的 groupId 作为新的组ID，保持一定的ID稳定性
        // 或者直接使用 currentGroupBlocks[0].groupId
        const newGroupId = Math.min(...Array.from(oldGroupIds));
        
        // 如果旧的组数量 > 1，说明发生了合并动作，需要播放动画
        const isMergeAction = oldGroupIds.size > 1;

        for (const block of currentGroupBlocks) {
            if (block.groupId !== newGroupId) {
                block.groupId = newGroupId;
                hasChange = true;
            }
        }

        if (isMergeAction && this._gameStartByUserTouch) {
            groupsToAnimate.add(newGroupId);
        }
      }
    }

    // 统一刷新外观
    this.refreshGroupAppearance();

    // 统一播放动画 (避免在计算过程中播放)
    if (groupsToAnimate.size > 0) {
        groupsToAnimate.forEach(groupId => {
             // 找到该组的一个代表方块即可
             const blocks = this.getBlocksByGroup(groupId);
             if (blocks.length > 0) {
                 this.mergeAnimationBatch(blocks);
             }
        });
    }
  }

     /**
   * 优化后的合并动画
   * 直接传入方块数组，不再重新查找
   */
  mergeAnimationBatch(groupBlocks: Block[]) {
    if (!this._gameStartByUserTouch || groupBlocks.length === 0) return;

    // 播放音效 (只播一次，而不是每个方块播一次)
    app.manager.sound.playEffect({name:'effect/ding'});

    // 计算中心点
    let minX = Number.MAX_VALUE, maxX = -Number.MAX_VALUE;
    let minY = Number.MAX_VALUE, maxY = -Number.MAX_VALUE;

    groupBlocks.forEach(block => {
      block.playFlashEffect(0.4); // 闪白特效
      const pos = block.node.position;
      if (pos.x < minX) minX = pos.x;
      if (pos.x > maxX) maxX = pos.x;
      if (pos.y < minY) minY = pos.y;
      if (pos.y > maxY) maxY = pos.y;
    });

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    // 创建父节点进行整体缩放
    let mergeNode = new Node('mergeNode');
    mergeNode.layer = this.blockContainer.layer;
    mergeNode.parent = this.blockContainer;
    mergeNode.setPosition(0, 0, 0); 
    
    // 批量挂载，注意：这步操作在8x8时依然有一定开销，但现在一帧只会对每个发生合并的组做一次
    groupBlocks.forEach(block => {
      if(block.node && block.node.isValid) {
          block.node.parent = mergeNode;
      }
    });

    const targetScale = 1.05;
    const offsetX = centerX * (1 - targetScale);
    const offsetY = centerY * (1 - targetScale);

    tween(mergeNode)
      .to(0.15, { // 稍微缩短时间，让手感更脆
        scale: v3(targetScale, targetScale, 1),
        position: v3(offsetX, offsetY, 0)
      }, { easing: 'quadOut' })
      .to(0.15, { 
        scale: v3(1, 1, 1),
        position: v3(0, 0, 0)
      }, { easing: 'quadIn' })
      .call(() => {
        // 还原
        groupBlocks.forEach(block => {
          if (block.node && block.node.isValid) {
            block.node.parent = this.blockContainer;
          }
        });
        mergeNode.destroy();
      })
      .start();
  }


    /**
     * 改变分组ID
     * @param fromGroupId 原分组ID
     * @param toGroupId 目标分组ID
     */
    changeGroupIdx(fromGroupId: number, toGroupId: number) {
        for (let [curIdx, block] of this.blockMap) {
            if (block.groupId == fromGroupId) {
                block.groupId = toGroupId;
            }
        }
    }

    /**
     * 获取同一组的所有方块
     * @param groupId 分组ID
     * @returns 方块数组
     */
    getBlocksByGroup(groupId: number) {
        let blocks: Block[] = [];
        for (let [curIdx, block] of this.blockMap) {
            if (block.groupId == groupId) {
                blocks.push(block);
            }
        }
        return blocks;
    }

    /**
     * 填充拖拽列表信息
     * @param draggedBlock 被拖拽的方块
     * @returns 拖拽方块列表及偏移量
     */
    fillDraggedBlockList(draggedBlock: Block): { block: Block, offset: Vec3 }[] {
        let blockInfos: { block: Block, offset: Vec3 }[] = [];
        this.draggedEmptyIdxSet.clear();
        for (let [curIdx, block] of this.blockMap) {
            if (block.groupId == draggedBlock.groupId) {
                // 计算偏移量
                let offset = v3(block.node.position).subtract(draggedBlock.node.position);
                blockInfos.push({ block, offset });
                // 设置节点层级
                block.node.setSiblingIndex(-1);
                // 记录空格索引
                this.draggedEmptyIdxSet.add(block.currentIdx);
            }
        }
        return blockInfos;
    }

    /**
     * 移动拖拽列表中的方块
     * @param targetPosition 目标位置
     */
    moveDraggedBlockList(targetPosition: Vec3) {
        for (let i = 0; i < this.draggedBlockList.length; i++) {
            let { block, offset } = this.draggedBlockList[i];
            let pos = v3(targetPosition).add(offset);
            block.node.setPosition(pos);
        }
    }

    /**
     * 结束拖拽分组列表
     * @param targetPosition 目标位置（可选）
     */
    endDragGroupList(targetPosition?: Vec3) {
        for (let i = 0; i < this.draggedBlockList.length; i++) {
            let { block, offset } = this.draggedBlockList[i];
            if (targetPosition != null) {
                let pos = v3(targetPosition).add(offset);
                this.setBlockToPositionWithAnim(block, pos);
            } else {
                // 返回原位置
                let pos = this.getPositionByIdx(block.currentIdx);
                this.setBlockToPositionWithAnim(block, pos);
            }
        }
        this.draggedBlockList = null;
    }

    /**
     * 将方块移动到指定索引位置（带动画）
     * @param block 方块
     * @param posId 目标索引
     */
    setBlockToPositionIdWithAnim(block: Block, posId: number, duration: number = 0.2) {
        Tween.stopAllByTarget(block.node);
        let targetPos = this.getPositionByIdx(posId);
        this.setBlockToPositionWithAnim(block, targetPos, duration);
    }

    /**
     * 将方块移动到指定位置（带动画）
     * @param block 方块
     * @param targetPos 目标位置
     */
    setBlockToPositionWithAnim(block: Block, targetPos: Vec3, duration: number = 0.2) {
        // 使用缓动动画移动方块
        tween(block.node).to(duration, { position: targetPos }, { easing: 'quadInOut' }).start();
    }

    /**
     * 世界坐标转换为本地坐标
     * @param _pos 世界坐标
     * @returns 本地坐标
     */
    worldPosToLocalPos(_pos: Vec3) { return this.node.getComponent(UITransform).convertToNodeSpaceAR(_pos, _pos); }

    /** 当前被拖拽的方块 */
    draggedBlock: Block = null;
    
    /** 拖拽的方块列表及偏移量 */
    draggedBlockList: { block: Block, offset: Vec3 }[] = null;

    /** 拖拽偏移量 */
    draggedOffset = v3(0, 0, 0);

    /** 由拖拽成组的方块引起的空格集合 */
    draggedEmptyIdxSet = new Set<number>();

    // 临时变量，用于触摸事件处理
    _location = v2();
    _touchLocation = v3();
    _worldPosition = v3();
    _moveTargetPosition = v3();

    _gameStartByUserTouch = false;
    
    /**
     * 触摸事件处理函数
     * @param eventTouch 触摸事件
     */
    onNodeTouch(eventTouch: EventTouch) {
        // 先检查反转动画是否完成，只有完成后才能点击拖动方块
        if (!app.manager.globaldata.getCanClickDragBlock()) {
            return;
        }
        eventTouch.getLocation(this._location);
        // 屏幕坐标转换为世界坐标
        this.camera.screenToWorld(this._touchLocation.set(this._location.x, this._location.y, 0), this._worldPosition);
        this._worldPosition.z = 0;

        // 世界坐标转换为本地坐标
        let localPos = this.worldPosToLocalPos(this._worldPosition);

        this._gameStartByUserTouch = true;
        //如果是第一关，则隐藏手指
        if (app.store.game.level == 1) {
            const figure = this.node.getChildByPath('/BlockContainer/hand');
            if (figure) {
                figure.destroy();
                app.manager.globaldata.setNeedGuideOne(false);
            }
        }
        
        // 根据触摸类型处理
        switch (eventTouch.type) {
            case 'touch-start': {
                // 获取触摸位置的索引
                let touchedIdx = this.getIdxByPos(localPos);
                if (touchedIdx == null) return;
                
                // 设置拖拽信息
                this.draggedBlock = this.blockMap.get(touchedIdx);
                this.draggedOffset.set(localPos).subtract(this.draggedBlock.node.position);
                this.draggedBlockList = this.fillDraggedBlockList(this.draggedBlock);
                log('touchedIdx', touchedIdx, this.draggedBlock.groupId, this.draggedBlockList, this.draggedOffset);

                app.manager.vibrate.playVibrateShort();
                break;
            }
            case 'touch-move': {
                // 移动拖拽的方块
                if (this.draggedBlockList != null) {
                    this._moveTargetPosition.set(localPos).subtract(this.draggedOffset);
                    this.moveDraggedBlockList(this._moveTargetPosition);
                }
                break;
            }
            case 'touch-end':
            case 'touch-cancel':
                if (this.draggedBlockList != null) {
                    // 检查拖拽结束位置的合理性
                    let passed = this.checkDraggedEnd();
                    if (!passed) {
                        // 不合理则返回原位置
                        this.endDragGroupList();
                    }
                }
                // 重置拖拽状态
                this.draggedBlock = null;
                this.draggedEmptyIdxSet.clear();
                break;
        }
    }

    /**
   * 检查拖拽结束的合理性（修复版）
   * @returns 是否通过检查
   */
  checkDraggedEnd() {
    let passed = true;
    let draggedMoveList: { block: Block, targetPosId: number }[] = [];
    let needMakeWayList: Block[] = [];
    
    // 检查每个拖拽的方块位置
    for (let i = 0; i < this.draggedBlockList.length; i++) {
      let { block, offset } = this.draggedBlockList[i];
      // 预测位置的索引
      let idx = this.getIdxByPos(block.node.position);
      
      if (idx == null) {
        passed = false; // 移到了棋盘外面
        break;
      } else {
        draggedMoveList.push({ block, targetPosId: idx });
        // 如果目标位置不是原本就在手上的空位，说明有其他方块需要让路
        if (!this.draggedEmptyIdxSet.has(idx)) {
          needMakeWayList.push(this.blockMap.get(idx));
        } else {
          this.draggedEmptyIdxSet.delete(idx);
        }
      }
    }

    if (passed) {
      // 1. 准备让路方块的数据
      let makeWayMoveList: { block: Block, targetPosId: number }[] = [];
      for (let i = 0; i < needMakeWayList.length; i++) {
        let block = needMakeWayList[i];
        block.groupId = this.nextGroupId++; // 拆散分组
        let targetPosId = this.draggedEmptyIdxSet.values().next().value; // 找个空位给它
        makeWayMoveList.push({ block, targetPosId });
        this.draggedEmptyIdxSet.delete(targetPosId);
      }

      // 2. 处理“让路”的方块 (移动B -> A的位置)
      for (let { block, targetPosId } of makeWayMoveList) {
        // 更新映射关系
        block.currentIdx = targetPosId;
        this.blockMap.set(targetPosId, block);
        
        // 【重要修正】绝对不要在这里修改 block.row/col，那是切图用的 UV 坐标！
        
        // 只有位置发生改变，不需要调整层级(SiblingIndex)，直接飞过去
        this.setBlockToPositionIdWithAnim(block, targetPosId);
      }

      // 3. 处理“手持”的方块 (移动A -> B的位置)
      for (let { block, targetPosId } of draggedMoveList) {
        // 更新映射关系
        block.currentIdx = targetPosId;
        this.blockMap.set(targetPosId, block);
        
        // 播放移动动画
        this.setBlockToPositionIdWithAnim(block, targetPosId);
      }

      // 4. 清理拖拽状态
      this.draggedBlockList = null;

      // 5. 【核心优化】延迟计算分组和胜利检查
      // 解释：此时方块刚刚开始播放移动动画(Tween)。
      // 如果立刻调用 calcGroup，会触发大量的数学计算和 refresh()，导致动画的第一帧卡顿。
      // 我们延迟 0.25秒，等方块安稳落位了，利用 CPU 空闲时间再计算连接关系。
      this.scheduleOnce(() => {
          this.calcGroup();
          this.checkGameWin();
      }, 0.25);
    }

    return passed;
  }

    /**
     * 刷新分组外观
     * 根据分组情况设置方块的边缘和角落样式
     */
    refreshGroupAppearance() {
        for (let [curIdx, block] of this.blockMap) {
            let [row, col] = this.getRowColPos(block.currentIdx);

            // 检查右侧边缘
            {
                let other_posIdx = this.getIdxByRowCol([row, col + 1]);
                if (other_posIdx == null) {
                    block.rightEdge = true;
                } else {
                    let other_block = this.blockMap.get(other_posIdx);
                    if (block.groupId == other_block.groupId) {
                        block.rightEdge = false;
                    } else {
                        block.rightEdge = true;
                    }
                }
            }

            // 检查左侧边缘
            {
                let other_posIdx = this.getIdxByRowCol([row, col - 1]);
                if (other_posIdx == null) {
                    block.leftEdge = true;
                } else {
                    let other_block = this.blockMap.get(other_posIdx);
                    if (block.groupId == other_block.groupId) {
                        block.leftEdge = false;
                    } else {
                        block.leftEdge = true;
                    }
                }
            }

            // 检查上侧边缘
            {
                let other_posIdx = this.getIdxByRowCol([row - 1, col]);
                if (other_posIdx == null) {
                    block.topEdge = true;
                } else {
                    let other_block = this.blockMap.get(other_posIdx);
                    if (block.groupId == other_block.groupId) {
                        block.topEdge = false;
                    } else {
                        block.topEdge = true;
                    }
                }
            }

            // 检查下侧边缘
            {
                let other_posIdx = this.getIdxByRowCol([row + 1, col]);
                if (other_posIdx == null) {
                    block.bottomEdge = true;
                } else {
                    let other_block = this.blockMap.get(other_posIdx);
                    if (block.groupId == other_block.groupId) {
                        block.bottomEdge = false;
                    } else {
                        block.bottomEdge = true;
                    }
                }
            }

            // 重置角落标记
            block.cornerTop = false;
            block.cornerBottom = false;
            block.cornerLeft = false;
            block.cornerRight = false;

            // 检查角落
            {
                // 右上角
                if (!block.topEdge && !block.rightEdge) {
                    let other_posIdx = this.getIdxByRowCol([row - 1, col + 1]);
                    let other_block = this.blockMap.get(other_posIdx);
                    if (block.groupId != other_block.groupId) {
                        block.cornerTop = true;
                        block.cornerRight = true;
                    }
                }
                // 右下角
                if (!block.rightEdge && !block.bottomEdge) {
                    let other_posIdx = this.getIdxByRowCol([row + 1, col + 1]);
                    let other_block = this.blockMap.get(other_posIdx);
                    if (block.groupId != other_block.groupId) {
                        block.cornerRight = true;
                        block.cornerBottom = true;
                    }
                }
                // 左下角
                if (!block.bottomEdge && !block.leftEdge) {
                    let other_posIdx = this.getIdxByRowCol([row + 1, col - 1]);
                    let other_block = this.blockMap.get(other_posIdx);
                    if (block.groupId != other_block.groupId) {
                        block.cornerBottom = true;
                        block.cornerLeft = true;
                    }
                }
                // 左上角
                if (!block.leftEdge && !block.topEdge) {
                    let other_posIdx = this.getIdxByRowCol([row - 1, col - 1]);
                    let other_block = this.blockMap.get(other_posIdx);
                    if (block.groupId != other_block.groupId) {
                        block.cornerLeft = true;
                        block.cornerTop = true;
                    }
                }
            }

            // 刷新方块外观
            block.refresh();
        }
    }

   

    /**
     * 检查游戏是否胜利
     * 遍历所有方块，检查它们是否都在正确的位置上
     * @returns 是否胜利
     */
    checkGameWin() {
        for (let [curIdx, block] of this.blockMap) {
            if (block.currentIdx !== block.targetIdx) {
                return false;
            }
        }

        app.manager.vibrate.playVibrateHeavy();

        //播放特效
        let successTexiao = instantiate(this.successTexiaoPrefab);
        successTexiao.parent = this.node;
        //三秒后删除
        setTimeout(() => {
            successTexiao.removeFromParent();
        }, 3000);



        app.manager.globaldata.showPopupAnimation(this.node.getChildByName('BlockContainer'))
       
        //播放音效
        app.manager.sound.playEffect({name:'effect/GameSuccess'});
        //暂停倒计时
        app.manager.event.emit(app.config.eventname.pauseCountDown);
        // 这里可以添加胜利后的逻辑，比如显示胜利界面、播放胜利音效等
        //判断是否是每日一关
        if (app.manager.globaldata.getDailyChallenge()) {
            //每日挑战模式下，增加每日挑战进度
            app.store.level.completeDailyChallenge();
             //0.5秒后显示胜利界面
            setTimeout(() => {
                // 所有方块都在正确位置，游戏胜利
                app.manager.ui.show({name:"PopResult",data:{isWin:true,dailyChallenge:true}})
            }, 1000);    
        }else{
            //0.5秒后显示胜利界面
            setTimeout(() => {
                // 所有方块都在正确位置，游戏胜利
                app.manager.ui.show({name:"PopResult",data:{isWin:true,dailyChallenge:false}})
            }, 1000);    
        }   

        
        return true;
    }

    /**
     * 提示功能：随机选择一个位置不正确的方块，将其与目标位置的方块进行交换
     */
    onDaoJuTipUse() {
        // 获取所有方块的数组
        let blockList = Array.from(this.blockMap.values());
        // 随机打乱顺序
        blockList.sort(() => Math.random() - 0.5);
        
        // 遍历所有方块，找到第一个位置不正确的方块
        for (let block of blockList) {
            if (block.currentIdx !== block.targetIdx) {
                // 找到目标位置上的方块
                let targetBlock = this.blockMap.get(block.targetIdx);
                
                // 保存两个方块的当前索引
                let currentIdx1 = block.currentIdx;
                let currentIdx2 = targetBlock.currentIdx;
                
                // 更新blockMap中的映射关系
                this.blockMap.set(currentIdx1, targetBlock);
                this.blockMap.set(currentIdx2, block);
                
                // 更新两个方块的currentIdx属性
                block.currentIdx = currentIdx2;
                targetBlock.currentIdx = currentIdx1;
                
                
                // 带动画效果移动两个方块到目标位置
                this.setBlockToPositionIdWithAnim(block, currentIdx2, 0.2);
                this.setBlockToPositionIdWithAnim(targetBlock, currentIdx1, 0.2);
                
                // 设置方块层级，确保在最上层显示
                block.node.setSiblingIndex(-1);
                targetBlock.node.setSiblingIndex(-1);

                block.groupId = this.nextGroupId++;
                targetBlock.groupId = this.nextGroupId++;
                
                // 重新计算分组
                this.calcGroup();
                
                // 检查游戏是否胜利
                this.scheduleOnce(() => {
                    this.checkGameWin();
                }, 0.5); // 延迟检查，等待动画完成
                
                // 找到并处理完一个方块后退出函数
                return;
            }
        }
        
        // 如果所有方块都已经在正确的位置上
        log('所有方块都已经在正确的位置上！');
        this.checkGameWin();
    }


    /**
     * 新手引导
     */
    guide() {
        //显示新手引导
        let guideBlock: Block = this.blockMap.get(5);
        let guideTargetBlock: Block = this.blockMap.get(1);
        

        //在block添加手指
        app.manager.loader.loadAsync({
            path: '/hand',
            bundle: 'page-main',
            type: Prefab
        }).then((prefab) => {
            // 实例化预制体
            let guideFingerNode = instantiate(prefab);
            // 设置父节点
            guideFingerNode.parent = guideBlock.node.parent;
            guideFingerNode.setWorldPosition(guideBlock.node.worldPosition);
            guideFingerNode.setSiblingIndex(-1);

            tween(guideFingerNode)
                .delay(0.2)
                .call(() => {
                    // 手指按下
                    guideFingerNode.getChildByName('2').active = true;
                    guideFingerNode.getChildByName('1').active = false;
                })
                .delay(0.1)
                .to(1, { worldPosition: guideTargetBlock.node.worldPosition })
                .delay(0.1)
                .call(() => {
                    // 手指松开
                    guideFingerNode.getChildByName('2').active = false;
                    guideFingerNode.getChildByName('1').active = true;
                })
                .set({ worldPosition: guideBlock.node.worldPosition })
                .union()
                .repeatForever()
                .start();
        });
    }

    //按固定顺序打乱数组，用作第一关
    disruptForFirst() {
        //按特定位置打乱顺序
        let blockList = Array.from(this.blockMap.values());
        // 使用特定顺序打乱（不是随机）
        // 示例：将方块按[0, 2, 4, 6, 8, 1, 3, 5, 7]的顺序排列
        // 注意：targetIdx从0开始
        const order = [0, 2, 4, 6, 8, 1, 3, 5, 7];
        // 确保顺序数组长度与实际方块数量匹配
        const validOrder = order.filter(idx => idx < blockList.length);
        
        if (validOrder.length > 0) {
            // 根据特定顺序重新排列方块
            let newBlockList:any = [];
            
            // 先添加顺序数组中指定的方块
            validOrder.forEach(idx => {
                const block = blockList.find(b => b.targetIdx === idx);
                if (block) newBlockList.push(block);
            });
            
            // 再添加剩余的方块
            blockList.forEach(block => {
                if (!newBlockList.includes(block)) {
                    newBlockList.push(block);
                }
            });
            
            // 更新blockList为新的顺序
            blockList = newBlockList;
        }

        // 重新分配位置和索引
        blockList.forEach((block, idx) => {
            block.currentIdx = idx;
            this.blockMap.set(idx, block);
            let pos = this.getPositionByIdx(idx);
            block.node.setPosition(pos);
        });

        // 计算分组
        this.calcGroup();   
    }

}


