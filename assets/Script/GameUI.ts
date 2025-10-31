
import CardData from "./CardData";
import CardItem from "./CardItem";
import { GameConf } from "./GameConf";
import { GameModel } from "./GameModel";
import { IGameModelDelegate } from "./IGameModelDelegate";
import RESSpriteFrame from "./RESSpriteFrame";
import NotifyEffect from "./utils/NotifyEffect";
const { ccclass, property } = cc._decorator;


@ccclass
export default class GameUI extends cc.Component implements IGameModelDelegate {
    @property(cc.Node)
    guideFinger: cc.Node = null
    @property(cc.Node)
    CardBoxArr: cc.Node[] = []; // 六列
    @property(cc.Node)
    SArr: cc.Node[] = []; // S区域四槽
    @property(cc.Node)
    autoBtn: cc.Node = null
    @property(cc.Node)
    emptyCardArr: cc.Node[] = []
    @property(cc.Node)
    animArr: cc.Node[] = []
    @property(cc.Node)
    resultNode: cc.Node = null
    @property(cc.Node)
    maskNode: cc.Node = null
    @property(cc.Label)
    scoreLb: cc.Label = null
    @property(cc.Label)
    timeLb: cc.Label = null
    @property(cc.Label)
    moveLb: cc.Label = null

    firstLightArr:cc.Node[] = []
    private gameStartTime: number = 0;
    private elapsedTime: number = 0;
    private isTiming: boolean = false;
    scoreNum: number = 0
    guideFinishNum: number = 0
    needTip: boolean = true
    nowCard: cc.Node = null
    clickTime: number = 0
    private bgmAudioFlag: boolean = true
    private canPlayMusic: boolean = false
    public static instance: GameUI;
    gameModel: GameModel = null
    protected onLoad() {
        PlayerAdSdk.init();
        this.gameModel = new GameModel();
        this.gameModel.init(this);
        this.resize()
        let that = this;
        /**屏幕旋转尺寸改变 */
        cc.view.setResizeCallback(() => {
            that.resize();
        })
        this.maskNode.active = this.resultNode.active = this.autoBtn.active = false
        this.autoBtn.on(cc.Node.EventType.TOUCH_START, this.autoUpgradeAll, this)
        cc.find('Canvas').on('touchstart', () => {
            this.canPlayMusic = true
            this.bgmAudioFlag && cc.audioEngine.play(RESSpriteFrame.instance.bgmAudioClip, false, 1)
            this.bgmAudioFlag = false
        })
    }
    protected start() {
        this.guideFinger.active = false
        this.guideAutoFunc(4, 1)
        this.moveLb.string = `${this.clickTime}`
        this.scoreLb.string = `${this.scoreNum}`
        this.startTimer();
    }
    private startTimer() {
        this.gameStartTime = Date.now();
        this.elapsedTime = 0;
        this.isTiming = true;

        // 每秒钟更新一次时间显示
        this.schedule(() => {
            if (!this.isTiming) return;

            this.elapsedTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
            this.updateTimeDisplay();
        }, 1);
    }
    private stopTimer() {
        this.isTiming = false;
    }
    private updateTimeDisplay() {
        const minutes = Math.floor(this.elapsedTime / 60);
        const seconds = this.elapsedTime % 60;
        const formattedMinutes = minutes.toString().padStart(2, '0');
        const formattedSeconds = seconds.toString().padStart(2, '0');
        this.timeLb.string = `${formattedMinutes}:${formattedSeconds}`;
    }
    updateCount() {
        this.moveLb.string = `${this.clickTime}`
        this.scoreLb.string = `${this.scoreNum}`
    }
    guideAutoFunc(colMun: number, idx: number) {
        if (this.needTip) {
            let columnArr = this.CardBoxArr[colMun].children
            let cardNode = null
            let cardData = null
            for (let colIndex = 0; colIndex < columnArr.length; colIndex++) {
                cardNode = columnArr[colIndex]
                cardData = columnArr[colIndex].getComponent(CardData)
                if (!cardData.isBack) {
                    cardNode.getChildByName('cardLight').active = true
                    this.firstLightArr.push(cardNode)
                }
            }
            this.nowCard = columnArr[idx]
            this.autoFind()
            this.schedule(this.autoFind, 2.5)
        }
    }
    autoFind() {
        let data = this.nowCard.getComponent(CardData)
        let bottomNode = null //自动寻找卡牌
        let hasEmpty = false //是否存在空列
        let needPutEmpty = true //是否需要放入空列
        let emptyIndex = null
        for (const [colIndex, column] of this.CardBoxArr.entries()) {
            if (column.children.length != 0) {
                bottomNode = column.children[column.children.length - 1]
                if (this.gameModel.isCardCanUnder(data, bottomNode.getComponent(CardData))) {
                    needPutEmpty = false
                    let newParent = column
                    let curIdx = newParent.children.length - 1
                    this.guideAnim(colIndex, false, curIdx)
                    break;
                }
            } else {
                emptyIndex = colIndex
                hasEmpty = true
            }
        }
        if (hasEmpty && needPutEmpty) {
            //放入空列
            this.guideAnim(emptyIndex, true)
        }
    }
    guideAnim(columnIndex: number, isEmpty: boolean, idx: number = null) {
        let startPos = null
        let endPos = null
        startPos = this.nowCard.parent.convertToWorldSpaceAR(this.nowCard.position)
        startPos = this.guideFinger.parent.convertToNodeSpaceAR(startPos)
        if (isEmpty) {
            endPos = this.emptyCardArr[columnIndex].parent.convertToWorldSpaceAR(this.emptyCardArr[columnIndex].position)
        } else {
            endPos = this.CardBoxArr[columnIndex].children[idx].parent.convertToWorldSpaceAR(this.CardBoxArr[columnIndex].children[idx].position)
        }
        endPos = this.guideFinger.parent.convertToNodeSpaceAR(endPos)
        startPos = cc.v3(startPos.x + this.guideFinger.width / 4, startPos.y)
        endPos = cc.v3(endPos.x + this.guideFinger.width / 2, endPos.y - this.guideFinger.height / 2)
        this.guideFinger.position = startPos
        this.guideFinger.active = true
        cc.tween(this.guideFinger)
            .to(0.15, { scale: 0.9 })
            .to(0.15, { scale: 1 })
            .to(0.5, { position: endPos })
            .delay(0.2)
            .to(0.2, { opacity: 0 })
            .to(0.3, { position: startPos })
            .call(() => {
                this.guideFinger.active = false
                this.guideFinger.opacity = 255
            }).start()

    }
    showTipBtn() {
        if (this.guideFinishNum >= 1) { //所有卡牌已翻就跳提示
            this.autoBtn.active = true
            this.needTip = false
        }
    }
    // 一键自动升级函数
    private autoUpgradeAll() {
        this.unschedule(this.autoFind)
        this.guideFinger.stopAllActions()
        this.guideFinger.active = false
        this.autoBtn.active = false
        this.scheduleOnce(() => this.processNextUpgrade(), 0.1);
    }
    // 递归处理每张可升级卡牌
    private processNextUpgrade() {
        const movableCard = this.findNextMovableCard();
        if (movableCard) {
            this.moveCardToSArea(movableCard, () => {
                this.scheduleOnce(() => this.processNextUpgrade(), 0.15);
            });
        } else {
            cc.log("没有更多可升级的卡牌");
            this.showResultUI()
            this.stopTimer();
        }
    }

    // 查找可升级的卡牌
    private findNextMovableCard(): CardItem {
        // 检查S区域可升级的卡牌
        for (let sIndex = 0; sIndex < this.SArr.length; sIndex++) {
            const sCardData = this.SArr[sIndex].getComponent(CardData);
            for (let colIndex = 0; colIndex < this.CardBoxArr.length; colIndex++) {
                const column = this.CardBoxArr[colIndex];
                if (column.children.length > 0) {
                    const bottomCard = column.children[column.children.length - 1];
                    const cardItem = bottomCard.getComponent(CardItem);
                    if (this.gameModel.canScardLevelUp(
                        bottomCard.getComponent(CardData),
                        sCardData
                    )) {
                        return cardItem;
                    }
                }
            }
        }

        // 检查空S槽（首次放置A）
        for (let sIndex = 0; sIndex < this.SArr.length; sIndex++) {
            const sCardData = this.SArr[sIndex].getComponent(CardData);
            if (sCardData.num === 0) { // S区域无卡牌
                for (let colIndex = 0; colIndex < this.CardBoxArr.length; colIndex++) {
                    const column = this.CardBoxArr[colIndex];
                    if (column.children.length > 0) {
                        const bottomCard = column.children[column.children.length - 1];
                        const cardData = bottomCard.getComponent(CardData);
                        // 检查是否是A
                        if (cardData.num === 1) {
                            return bottomCard.getComponent(CardItem);
                        }
                    }
                }
            }
        }
        return null;
    }

    // 移动卡牌到S区域
    private moveCardToSArea(cardItem: CardItem, callback: Function) {
        const cardData = cardItem.node.getComponent(CardData);
        const fromColumn = cardData.colMun;

        // 找到对应的S区域位置
        let targetSIndex = -1;
        for (let sIndex = 0; sIndex < this.SArr.length; sIndex++) {
            const sCardData = this.SArr[sIndex].getComponent(CardData);
            if (this.gameModel.canScardLevelUp(cardData, sCardData)) {
                targetSIndex = sIndex;
                break;
            }
        }

        if (targetSIndex === -1) {
            // 处理首次放置A的情况
            for (let sIndex = 0; sIndex < this.SArr.length; sIndex++) {
                if (this.SArr[sIndex].getComponent(CardData).num === 0 && cardData.num === 1) {
                    targetSIndex = sIndex;
                    break;
                }
            }
        }

        if (targetSIndex !== -1) {
            const newParent = this.SArr[targetSIndex].parent;
            const worldPos = cardItem.node.parent.convertToWorldSpaceAR(cardItem.node.position);

            cardItem.node.removeFromParent(false);
            cardItem.node.parent = newParent;
            cardItem.node.position = newParent.convertToNodeSpaceAR(worldPos);
            const sCardData = this.SArr[targetSIndex].getComponent(CardData);
            sCardData.suit = cardData.suit;
            sCardData.num = cardData.num;
            this.moveUpdateData(fromColumn);
            cardData.isSCard = true;
            callback();
            this.animArr[targetSIndex].getComponent(cc.Animation).play('boom')
            cc.audioEngine.play(RESSpriteFrame.instance.cardAudioClip, false, 1)
            this.scoreNum += 100
            this.clickTime++
            this.updateCount()
            cc.tween(cardItem.node)
                .to(0.15, { position: cc.Vec3.ZERO }, { easing: 'quadOut' })
                .call(() => {
                    cardItem.node.off(cc.Node.EventType.TOUCH_START, cardItem.onTouchStart, cardItem);
                    cardItem.node.off(cc.Node.EventType.TOUCH_MOVE, cardItem.onTouchMove, cardItem);
                    cardItem.node.off(cc.Node.EventType.TOUCH_END, cardItem.onTouchEnd, cardItem);
                })
                .start();
        }
    }

    createCardAtColumn(index: number, card: { suit: number; num: number, isBack: boolean }, position: cc.Vec3, isBottom: boolean) {
        const column = this.CardBoxArr[index];
        const cardNode = cc.instantiate(RESSpriteFrame.instance.cardPre);
        cardNode.name = `col${index}_${GameConf.suitArr[card.suit]}_${card.num}`
        cardNode.parent = column;
        let cardData = cardNode.addComponent(CardData)
        cardData.isSCard = false
        cardData.suit = card.suit
        cardData.num = card.num
        cardData.colMun = index
        cardData.zzIndex = -card.num + 999
        cardData.isBottom = isBottom
        cardData.originalPos = position
        cardNode.getComponent(CardItem).initItem()
        if (card.isBack) {
            cardNode.getChildByName('cardback').active = true
            cardData.isBack = true
        }
        cardNode.getComponent(CardItem).gameUI = this
        this.updateCardSprite(cardNode.getChildByName('font'), cardData.suit, cardData.num)
        cardNode.position = position
    }
    updateCardSprite(card: cc.Node, suit: number, num: number) {
        const sprite = card.getComponent(cc.Sprite);
        const path = this.gameModel.getCardSprite(suit, num);
        cc.loader.loadRes(path, cc.SpriteFrame, (err, res) => {
            if (err) {
                console.error("加载卡牌资源失败:", path, err);
                return;
            }
            sprite.spriteFrame = res;
        });
    }
    validateMove(card: CardData, targetCol: cc.Node): boolean {
        return false
    }
    moveUpdateData(fromColumn: number, toColumn: number = null): void {
        if (toColumn != null) {
            this.gameModel.moveUpdateData(this.emptyCardArr, this.CardBoxArr, fromColumn, toColumn);
        } else {
            this.gameModel.moveUpdateData(this.emptyCardArr, this.CardBoxArr, fromColumn, null);
        }
        let checkCardArr = this.CardBoxArr[fromColumn].children
        let checkNode = null
        if (checkCardArr.length == 1 && checkCardArr[0].getComponent(CardData).isBack) {
            checkNode = checkCardArr[0]
            let rotateNode = checkNode.getChildByName('cardback')
            //翻牌动画
            cc.tween(checkNode)
                .to(0.15, { eulerAngles: cc.v3(0, -90, 0), scaleX: 0 })
                .call(() => {
                    rotateNode.active = false
                    checkNode.getChildByName('font').active = true
                })
                .to(0.15, { eulerAngles: cc.v3(0, 0, 0), scaleX: 1 })
                .call(() => {
                    checkNode.getComponent(CardData).isBack = false
                }).start()
        }
    }
    checkPass() {
        if (this.guideFinishNum == 0 && this.CardBoxArr[4].children.length == 1 && this.CardBoxArr[4].children[0].getComponent(CardData).isBack) {
            this.guideFinishNum++
            // this.CardBoxArr[5].children.forEach((node) => {
            //     node.getChildByName('cardLight').active = false
            // })
            this.firstLightArr.forEach((node)=>{
                node.getChildByName('cardLight').active = false
            })
            this.guideFinger.stopAllActions()
            this.guideFinger.opacity = 255
            this.unschedule(this.autoFind)
            this.guideAutoFunc(2, 1)
        }
        if (this.guideFinishNum == 1 && this.CardBoxArr[2].children.length == 1 && this.CardBoxArr[2].children[0].getComponent(CardData).isBack) {
            this.guideFinishNum++
            this.firstLightArr.forEach((node)=>{
                node.getChildByName('cardLight').active = false
            })
            this.guideFinger.stopAllActions()
                this.guideFinger.active = false
                this.guideFinger.opacity = 255
                this.unschedule(this.autoFind)
        }
        this.updateCount()
        let isPass = true
        this.SArr.forEach((item) => {
            if (item.getComponent(CardData).num != 13) isPass = false
        })
        if (isPass) {
            this.autoBtn.active = false
            this.showResultUI()
        }
    }
    showResultUI() {
        setTimeout(() => {
            this.maskNode.active = true
        }, 300)
        NotifyEffect.NormalShowUI(this.resultNode, RESSpriteFrame.instance.comeOutAudioClip, 0.5, this.canPlayMusic, () => {
            cc.audioEngine.play(RESSpriteFrame.instance.cherrUpAudioClip, false, 1)
        })
    }

    private resize() {
        const canvasValue: any = cc.Canvas.instance;
        let frameSize = cc.view.getFrameSize();
        let isVerTical = cc.winSize.height > cc.winSize.width
        if (isVerTical) {//竖屏
            if (cc.winSize.width / cc.winSize.height > 0.7) {
                cc.Canvas.instance.fitHeight = true;
                cc.Canvas.instance.fitWidth = false;
            } else {
                cc.Canvas.instance.fitHeight = false;
                cc.Canvas.instance.fitWidth = true;
            }
        } else {
            cc.Canvas.instance.fitHeight = true;
            cc.Canvas.instance.fitWidth = false;
        }
        // cc.director.getScene().getComponentsInChildren(cc.Widget).forEach(function (t) {
        //     t.updateAlignment()
        // });
        // this.maxBg.active = !isVerTical
    }
    private cashoutFunc() {
        console.log('跳转');
        this.canPlayMusic && cc.audioEngine.play(RESSpriteFrame.instance.clickAudioClip, false, 1)
        PlayerAdSdk.gameEnd()
        PlayerAdSdk.jumpStore()
    }
}
