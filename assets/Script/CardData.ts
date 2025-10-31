const {ccclass, property} = cc._decorator;

@ccclass
export default class CardData  extends cc.Component {
    @property(Number)
    colMun:number = 0
    @property(Number)
    suit: number = 0; // 0-3（方块、黑桃、红桃、梅花）
    @property(Number)
    num: number = 0; // 1-13（A=1, K=13）
    @property(Number)
    zzIndex: number = 0; // 1-13（A=1, K=13）
    @property({ type: cc.Boolean })
    public isSCard: boolean = false;
    @property({ type: cc.Boolean })
    public isBottom: boolean = false;   //是否是最后一张，可以拖动该卡牌，也可以用于检测是否其他牌可以拖动到此卡牌下方
    @property({ type: cc.Boolean,tooltip:'是否为底框卡牌'})
    public isEmptyCard: boolean = false;
    @property({ type: cc.Boolean,tooltip:'底框卡牌是否为空'})
    public isEmpty: boolean = false;
    @property({ type: cc.Boolean,tooltip:'反面'})
    public isBack: boolean = false;
    
    public originalPos:cc.Vec3 = null
}
