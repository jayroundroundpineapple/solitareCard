import CardData from "./CardData";
import CardItem from "./CardItem";
import { GameConf } from "./GameConf";
import GameUI from "./GameUI";
import { IGameModelDelegate } from "./IGameModelDelegate";

export interface BoxItem {
    boxType: number,
    capacity: number,
    nowIndex: number,
    isFull: boolean,
    posArr: cc.Vec3[],
    isLock: boolean
}
export interface Card {
    cards: CardItem[]; // 添加卡牌数组
}
export interface floorData {

}
export let mGame: GameUI = null
export class GameModel {
    private delegate: IGameModelDelegate;
    public boxData: BoxItem[] = []
    public CardData: Card[] = []
    public mGame: GameUI = null


    init(delegate: IGameModelDelegate) {
        // this.mGame = gameUI;
        this.delegate = delegate   //gameUI
        this.initSArea();
        this.initCardBoxes();
    }

    private initSArea() {
        const sData = [
            { suit: 0, num: 5 }, // 方块5
            { suit: 1, num: 7 }, // 黑桃7
            { suit: 2, num: 8 }, // 红桃8
            { suit: 3, num: 6 }, // 梅花6
        ];
    }

    private initCardBoxes() {
        this.createColumn(0, [
            { suit: 2, num: 12,isBack: false }, // 红桃Q（红）
            { suit: 1, num: 11,isBack: false }, // 黑桃J（黑）
            { suit: 0, num: 10,isBack: false }, // 方块10（红）
            { suit: 1, num: 9,isBack: false }, // 黑桃9（黑）
            { suit: 0, num: 8,isBack: false }, // 方块8（红）
            { suit: 3, num: 7,isBack: false }, // 梅花7（黑）
        ]);
        //0方块 1黑桃 2 红桃 3梅花
        this.createColumn(1, [
            { suit: 2, num: 13,isBack: false }, // 黑桃K（黑）
            { suit: 1, num: 12,isBack: false }, // 红桃Q（红）
            { suit: 2, num: 11,isBack: false }, // 梅花J（黑）
            { suit: 1, num: 10,isBack: false }, // 方块10（红）
            { suit: 0, num: 9,isBack: false }, // 黑桃9（黑）
            { suit: 3, num: 8,isBack: false }, // 红桃8（红）
            { suit: 0, num: 7,isBack: false }, // 梅花7（黑）
        ]);

        this.createColumn(2, [
            { suit: 1, num: 13,isBack: true }, // 方块K（红）
            { suit: 0, num: 12,isBack: false }, // 梅花Q（黑）
            { suit: 3, num: 11,isBack: false }, // 梅花J（黑）
            { suit: 2, num: 10,isBack: false }, // 红桃10（红）
            { suit: 3, num: 9,isBack: false }, // 梅花9（黑）

        ]);

        // 列4：空（初始无卡片）
        this.createColumn(4, [
            { suit: 3, num: 13, isBack: true }, // 梅花K（黑）
            { suit: 3, num: 12, isBack: false }, // 梅花Q（黑）
            { suit: 0, num: 11, isBack: false }, // 红桃J（红）
            { suit: 3, num: 10, isBack: false }, // 黑桃10（黑）
            { suit: 2, num: 9, isBack: false }, // 方块9（红）
            { suit: 1, num: 8, isBack: false }, // 梅花8（黑）
        ]);

        // 列6：背面×2 + K(13)（背面需处理，此处显示K）
        this.createColumn(5, [
            { suit: 0, num: 13, isBack: false }, // 方块K（红）
        ]);
    }
    public isNodeOverBox(nodeA: cc.Node, nodeB: cc.Node) {
        let nodeABox = nodeA.getBoundingBoxToWorld()
        let nodeBBox = nodeB.getBoundingBoxToWorld()
        return nodeABox.intersects(nodeBBox)
    }
    private createColumn(index: number, cards: { suit: number, num: number, isBack: boolean }[]) {
        cards.forEach((card, idx) => {
            const isBottomCard = (idx === cards.length - 1)
            const position = cc.v3(4, -idx * GameConf.YGap)
            this.delegate.createCardAtColumn(index, card, position, isBottomCard)
        })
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
    //判断是否花色交替，卡牌递减
    isCardCanUnder(cardData1, cardData2) {
        let suit1 = cardData1.suit
        let suit2 = cardData2.suit
        let num1 = cardData1.num
        let num2 = cardData2.num
        const canPutUnder = (suit1 % 2 !== suit2 % 2) && (num2 - num1 == 1)
        return canPutUnder
    }
    canScardLevelUp(nowCardData, ScardData) {
        let suit1 = nowCardData.suit
        let suit2 = ScardData.suit
        let num1 = nowCardData.num
        let num2 = ScardData.num
        const canLevelUp = (suit1 == suit2) && (num1 - num2 == 1)
        return canLevelUp
    }
    moveUpdateData(emptyArr, CardBoxArr, fontColmun, nowColMun = null) {
        emptyArr[fontColmun].getComponent(CardData).isEmpty = !(CardBoxArr[fontColmun].children.length > 0)
        CardBoxArr[fontColmun].children.forEach((card, index) => {
            if (index == CardBoxArr[fontColmun].children.length - 1) {
                card.getComponent(CardData).isBottom = true
            } else {
                card.getComponent(CardData).isBottom = false
            }
            card.getComponent(CardData).colMun = fontColmun
        })
        if (nowColMun != null) {
            emptyArr[nowColMun].getComponent(CardData).isEmpty = !(CardBoxArr[nowColMun].children.length > 0)
            CardBoxArr[nowColMun].children.forEach((card, index) => {
                if (index == CardBoxArr[nowColMun].children.length - 1) {
                    card.getComponent(CardData).isBottom = true
                } else {
                    card.getComponent(CardData).isBottom = false
                }
                card.getComponent(CardData).colMun = nowColMun
            })
        }
    }
}