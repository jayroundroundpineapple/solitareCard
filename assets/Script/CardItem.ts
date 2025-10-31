import CardData from "./CardData";
import { GameConf } from "./GameConf";
import GameUI from "./GameUI";
import RESSpriteFrame from "./RESSpriteFrame";

const { ccclass, property } = cc._decorator;

@ccclass
export default class CardItem extends cc.Component {
    moveTime: number = 0
    isSCard: boolean = false
    private originalPos: any = null
    private isDragging: boolean = false;  //正在被拖动
    private targetColumn: cc.Node = null
    private isStackDragging: boolean = false; // 是否拖动多张牌
    carDataItem: any = null
    public gameUI: GameUI = null;
    initItem() {
        this.carDataItem = this.node.getComponent(CardData)
        if (!this.carDataItem.isSCard) {
            this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        }
    }
    onTouchStart() {
        if (!this.node.getComponent(CardData).isBack) {
            this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
            this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
            this.moveTime = Date.now()
            this.originalPos = this.node.position;
            this.isDragging = true;
            this.checkStackDragging();
            this.node.parent.setSiblingIndex(999)
        }
    }

    onTouchMove(event) {
        if (this.isDragging) {
            const delta = event.getDelta();
            if (this.isStackDragging) {
                this.moveStack(delta);
            } else {
                this.carDataItem = this.node.getComponent(CardData)
                if (this.carDataItem.isBottom) {
                    this.node.x += delta.x
                    this.node.y += delta.y
                }
            }
        }
    }
    onTouchEnd() {
        this.isDragging = false;
        const data = this.node.getComponent(CardData);
        // this.node.zIndex = data.zzIndex
        let colMunArr = null
        let isContact: boolean = false
        let currIndex: number = 0
        let canPutUnder = false
        let bottomNode = null //自动寻找卡牌
        let hasEmpty = false //是否存在空列
        let needPutEmpty = true //是否需要放入空列
        let emptyIndex = null
        let canLevelUpScard = false
        const touchDuration = Date.now() - this.moveTime
        if (touchDuration < 100) {
            if (this.carDataItem.isBottom) {
                //走自动寻找逻辑 -- 先走SCard逻辑
                console.log('autoFind')
                //先判断卡牌规则位置放入，然后再判断有没有空的列
                let SArr = this.gameUI.SArr
                for (let i = 0; i < SArr.length; i++) {
                    canLevelUpScard = this.gameUI.gameModel.canScardLevelUp(this.carDataItem, SArr[i].getComponent(CardData))
                    if (canLevelUpScard) {
                        this.levelUpFunc(i)
                        this.gameUI.scoreNum += 100
                        break;
                    }
                }
            }
            if (!canLevelUpScard) {
                for (const [colIndex, column] of this.gameUI.CardBoxArr.entries()) {
                    if (column.children.length != 0) {
                        bottomNode = column.children[column.children.length - 1]
                        if (this.gameUI.gameModel.isCardCanUnder(data, bottomNode.getComponent(CardData))) {
                            needPutEmpty = false
                            let newParent = column
                            let curIdx = newParent.children.length
                            this.moveFormParent(newParent, curIdx)
                            this.gameUI.moveUpdateData(data.colMun, colIndex)
                            break;
                        }
                    } else {
                        emptyIndex = colIndex
                        hasEmpty = true
                    }
                }
                if (hasEmpty && needPutEmpty) {
                    //放入空列
                    console.log('空列')
                    if (this.isStackDragging || this.carDataItem.isBottom) {
                        let newParent = this.gameUI.CardBoxArr[emptyIndex]
                        this.moveFormParent(newParent, 0)
                        this.gameUI.moveUpdateData(data.colMun, emptyIndex)
                    }
                }
            }
            this.gameUI.clickTime++
        }
        else {
            //这里做判断，当前移动的卡牌是否与某一列的卡牌相重叠 -- 检测在哪一列
            for (const [colIndex, column] of this.gameUI.CardBoxArr.entries()) {
                colMunArr = column.children
                for (let i = 0; i < colMunArr.length; i++) {
                    if (i == colMunArr.length - 1 && data.colMun != colIndex) {
                        //检测是否重叠
                        isContact = this.gameUI.gameModel.isNodeOverBox(this.node, colMunArr[i])
                        if (isContact) {
                            let cardData1 = this.node.getComponent(CardData)
                            let cardData2 = colMunArr[i].getComponent(CardData)
                            canPutUnder = this.gameUI.gameModel.isCardCanUnder(cardData1, cardData2)
                            if (canPutUnder) {
                                let newParent = colMunArr[i].parent
                                currIndex = colMunArr.length
                                this.moveFormParent(newParent, currIndex)
                                //将当前卡牌移动到这个卡牌的下面位置
                                this.gameUI.moveUpdateData(cardData1.colMun, colIndex)
                                break;
                            }
                        }
                    }
                }
            }
            //空列检测
            let emptyArr = this.gameUI.emptyCardArr
            let emptyFlag: boolean = false
            for (let i = 0; i < emptyArr.length; i++) {
                isContact = this.gameUI.gameModel.isNodeOverBox(this.node, emptyArr[i])
                if (isContact && emptyArr[i].getComponent(CardData).isEmpty) {
                    emptyFlag = true
                    let cardData1 = this.node.getComponent(CardData)
                    let newParent = this.gameUI.CardBoxArr[i]
                    this.moveFormParent(newParent, 0)
                    //将当前卡牌移动到这个卡牌的下面位置
                    this.gameUI.moveUpdateData(cardData1.colMun, i)
                    break;
                }
            }
            if (!isContact || !canPutUnder) {
                this.resetPosition();
            }
            if (!canPutUnder && isContact && emptyFlag) {
                this.gameUI.clickTime++
            }
        }
        this.gameUI.showTipBtn()
        this.gameUI.checkPass()
        this.isStackDragging = false;
        console.log(this.gameUI.clickTime)
        this.node.off(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.off(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
    }
    //升级Scard
    levelUpFunc(sIndex: number) {
        let newParent = this.gameUI.SArr[sIndex].parent
        let fontPos = this.node.parent.convertToWorldSpaceAR(this.node.position)
        let fromColumn = this.node.getComponent(CardData).colMun
        this.node.removeFromParent(false)
        this.node.parent = newParent
        this.node.parent.setSiblingIndex(999)
        this.node.position = this.node.parent.convertToNodeSpaceAR(fontPos)
        this.gameUI.SArr[sIndex].getComponent(CardData).num += 1
        setTimeout(() => {
            this.gameUI.animArr[sIndex].getComponent(cc.Animation).play('boom')
            cc.audioEngine.play(RESSpriteFrame.instance.cardAudioClip, false, 1)
        }, 300)
        cc.tween(this.node)
            .to(0.4, { position: cc.v3(0, 0, 0) }, { easing: 'quadOut' })
            .call(() => {
                this.node.off(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
                this.node.off(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
                this.node.off(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
                this.node.getComponent(CardData).isSCard = true
                this.gameUI.moveUpdateData(fromColumn)
            })
            .start()
    }
    // 同步移动多张牌
    private moveStack(delta) {
        const parent = this.node.parent;
        const index = parent.children.indexOf(this.node);
        for (let i = index; i < parent.children.length; i++) {
            const card = parent.children[i];
            card.position = card.position.add(delta);
        }
    }
    //更换卡牌父节点和移动位置
    private moveFormParent(newParent: cc.Node, currIdx: number) {
        let nodeArr = []
        let nodeIndex = this.node.parent.children.indexOf(this.node)
        for (let j = nodeIndex; j < this.node.parent.children.length; j++) {
            nodeArr.push(this.node.parent.children[j])
        }
        let index = 0
        nodeArr.forEach(node => {
            let fontPos = node.parent.convertToWorldSpaceAR(node.position)
            node.removeFromParent(false)
            node.parent = newParent
            this.node.parent.setSiblingIndex(999)
            node.position = node.parent.convertToNodeSpaceAR(fontPos)
            cc.tween(node)
                .to(0.2, { position: cc.v3(GameConf.cardX, - ((currIdx + index) * GameConf.YGap), 0) })
                .start()
            node.getComponent(CardData).originalPos = cc.v3(GameConf.cardX, -((currIdx + index) * GameConf.YGap))
            index++
        });
    }
    private checkStackDragging() {
        const parent = this.node.parent;
        const index = parent.children.indexOf(this.node);
        if (index === parent.children.length - 1) {
            return;
        }
        // 检查下方牌是否形成合法序列（颜色交替且数字连续递减）
        let isValidStack = true;
        let currentCard = this.node;
        let currentData = currentCard.getComponent(CardData);
        for (let i = index + 1; i < currentCard.parent.children.length; i++) {
            let nextCard = parent.children[i];
            let nextData = nextCard.getComponent(CardData);
            isValidStack = this.gameUI.gameModel.isCardCanUnder(nextData, currentData)
            if (!isValidStack) break;
            currentCard = nextCard;
            currentData = nextData;
        }
        this.isStackDragging = isValidStack;
    }
    getCardSprite(suit: number, num: number) {
        let path = '';
        switch (suit) {
            case 0: path = `ui/fangkuai/${num}`; break;
            case 1: path = `ui/heitao/${num}`; break;
            case 2: path = `ui/hongtao/${num}`; break;
            case 3: path = `ui/meihua/${num}`; break;
        }
        return path
    }
    private moveToColumn(targetTop: cc.Node) {
        this.node.parent = this.targetColumn;
        this.node.position = targetTop ? cc.v3(0, 0, 0) : cc.v3(0, 0, 0)
    }
    private resetPosition() {
        if (this.isStackDragging) {
            const parent = this.node.parent
            const index = parent.children.indexOf(this.node)
            for (let i = index; i < parent.children.length; i++) {
                const card = parent.children[i]
                const cardData = card.getComponent(CardData)
                card.position = cardData.originalPos
            }
        } else {
            this.node.position = this.originalPos;
        }
    }
}

