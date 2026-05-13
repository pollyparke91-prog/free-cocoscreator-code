import { _decorator, Component, Node, Sprite, v2, v3, v4, Label, find, tween, Vec3, Material, Vec4, SpriteFrame } from 'cc';
import { EDITOR } from 'cc/env';
import { Stage } from './Stage';
import { app } from 'db://assets/app/app';
const { ccclass, property, executeInEditMode } = _decorator;

@ccclass('Block')
@executeInEditMode
export class Block extends Component {

    /** 舞台实例引用 */
    stage: Stage = null;

    // --- 属性定义 (保持原样) ---
    @property private _row: number = 0;
    @property public get row(): number { return this._row; }
    public set row(v: number) { this._row = v; if (EDITOR) this.refresh(); }

    @property private _col: number = 0;
    @property public get col(): number { return this._col; }
    public set col(v: number) { this._col = v; if (EDITOR) this.refresh(); }

    @property private _leftEdge: boolean = false;
    @property public get leftEdge(): boolean { return this._leftEdge; }
    public set leftEdge(v: boolean) { this._leftEdge = v; if (EDITOR) this.refresh(); }

    @property private _rightEdge: boolean = false;
    @property public get rightEdge(): boolean { return this._rightEdge; }
    public set rightEdge(v: boolean) { this._rightEdge = v; if (EDITOR) this.refresh(); }

    @property private _bottomEdge: boolean = false;
    @property public get bottomEdge(): boolean { return this._bottomEdge; }
    public set bottomEdge(v: boolean) { this._bottomEdge = v; if (EDITOR) this.refresh(); }

    @property private _topEdge: boolean = false;
    @property public get topEdge(): boolean { return this._topEdge; }
    public set topEdge(v: boolean) { this._topEdge = v; if (EDITOR) this.refresh(); }

    @property private _cornerRight: boolean = false;
    @property public get cornerRight(): boolean { return this._cornerRight; }
    public set cornerRight(v: boolean) { this._cornerRight = v; if (EDITOR) this.refresh(); }

    @property private _cornerLeft: boolean = false;
    @property public get cornerLeft(): boolean { return this._cornerLeft; }
    public set cornerLeft(v: boolean) { this._cornerLeft = v; if (EDITOR) this.refresh(); }

    @property private _cornerBottom: boolean = false;
    @property public get cornerBottom(): boolean { return this._cornerBottom; }
    public set cornerBottom(v: boolean) { this._cornerBottom = v; if (EDITOR) this.refresh(); }

    @property private _cornerTop: boolean = false;
    @property public get cornerTop(): boolean { return this._cornerTop; }
    public set cornerTop(v: boolean) { this._cornerTop = v; if (EDITOR) this.refresh(); }

    // --- 游戏逻辑属性 ---
    targetIdx: number = null;
    currentIdx: number = null;
    groupId: number = null;

    @property edgeValue = .1;
    @property cornerValue = .1;
    @property(Node) reverseNode: Node = null;

    // --- 性能优化缓存变量 ---
    private _sprite: Sprite = null;
    private _materialInstance: Material = null;

    // 缓存上一次提交给 Shader 的值，用于去重
    private _cacheSliceParams: Vec4 = new Vec4(-1, -1, -1, -1);
    private _cacheEdgeParams: Vec4 = new Vec4(-1, -1, -1, -1);
    private _cacheCornerParams: Vec4 = new Vec4(-1, -1, -1, -1);
    
    // 临时变量，避免每帧 new Vec4
    private _tempVec4: Vec4 = new Vec4();

    onLoad(): void {
        // 1. 缓存组件
        this._sprite = this.getComponent(Sprite);
        
        // 2. 提前获取并缓存 MaterialInstance
        // 注意：在编辑器模式下不要频繁获取 Instance，以免泄露，但在运行时这是必须的
        if (!EDITOR) {
            this._materialInstance = this._sprite.getMaterialInstance(0);
        }

        // 延迟翻转动画
        if(!EDITOR){
            this.scheduleOnce(() => {
                this.reverse();
            }, 0.5); 
        }
    }

    /**
     * 刷新方块外观
     * 深度优化版本：增加脏检测，减少 GPU 通信
     */
    refresh() {
        if (!this._sprite) this._sprite = this.getComponent(Sprite);
        
        // 获取材质实例 (优先使用缓存)
        let material = this._materialInstance;
        if (!material) {
            // 兼容编辑器模式或 onLoad 尚未执行的情况
            material = this._sprite.getMaterialInstance(0); 
        }

        if (!material) return;

        // 1. 更新切片参数 (Slice Params)
        // 通常这个只在初始化时变，但为了稳健我们也做检查
        const w = this.stage?.Width ?? 5;
        const h = this.stage?.Height ?? 6;
        
        // 使用临时变量设值
        this._tempVec4.set(w, h, this.col, this.row);
        
        // 脏检测：只有数值不同才提交给 GPU
        if (!this._tempVec4.equals(this._cacheSliceParams)) {
            this._cacheSliceParams.set(this._tempVec4); // 更新缓存
            material.setProperty('sliceParams', this._cacheSliceParams);
        }

        // 2. 更新边缘参数 (Edge Params)
        // 计算边缘值
        const ev = this.edgeValue;
        const ev_h = this.edgeValue / 6 * 5; // 纵向修正
        
        this._tempVec4.set(
            this.rightEdge ? ev : 0,
            this.leftEdge ? ev : 0,
            this.bottomEdge ? ev_h : 0,
            this.topEdge ? ev_h : 0
        );

        // 脏检测
        if (!this._tempVec4.equals(this._cacheEdgeParams)) {
            this._cacheEdgeParams.set(this._tempVec4);
            material.setProperty('edgeParams', this._cacheEdgeParams);
        }

        // 3. 更新角落参数 (Corner Params)
        const cv = this.cornerValue;
        const cv_h = this.cornerValue / 6 * 5;

        this._tempVec4.set(
            this.cornerRight ? cv : 0,
            this.cornerLeft ? cv : 0,
            this.cornerBottom ? cv_h : 0,
            this.cornerTop ? cv_h : 0
        );

        // 脏检测
        if (!this._tempVec4.equals(this._cacheCornerParams)) {
            this._cacheCornerParams.set(this._tempVec4);
            material.setProperty('cornerParams', this._cacheCornerParams);
        }
    }

    /**
     * 反转卡牌
     */
    reverse() {
        if(!this.reverseNode) return;
        tween(this.node)
            .to(0.3, { eulerAngles: new Vec3(0, 90, 0) }, { easing: 'quadInOut' })
            .call(() => {
                this.reverseNode.active = !this.reverseNode.active;
            })
            .to(0.3, { eulerAngles: new Vec3(0, 0, 0) }, { easing: 'quadInOut' })
             .call(() => {
                app.manager.globaldata.setCanClickDragBlock(true);
            })
            .start();
    }

    /**
     * 播放闪白特效
     * 优化：避免重复 getComponent，使用缓存的 Material
     */
    playFlashEffect(duration: number = 0.3) {
        if (!this._sprite) this._sprite = this.getComponent(Sprite);
        
        let material = this._materialInstance;
        if (!material) material = this._sprite.getMaterialInstance(0);

        let obj = { val: 0 };
        // 临时 Vec4，避免在 onUpdate 中 new 对象 (虽然 JS 引擎会优化，但能省则省)
        let flashVec = new Vec4(); 

        tween(obj)
            .to(duration * 0.3, { val: 0.8 }, { 
                onUpdate: () => {
                    flashVec.set(obj.val, 0, 0, 0);
                    material.setProperty('flashParams', flashVec);
                }
            })
            .to(duration * 0.7, { val: 0 }, { 
                onUpdate: () => {
                    flashVec.set(obj.val, 0, 0, 0);
                    material.setProperty('flashParams', flashVec);
                }
            })
            .start();
    }
}
//源码网站 开vpn全局模式打开 https://web3incubators.com/  //客服联系方式 https://web3incubators.com/kefu.html