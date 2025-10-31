// IGameModelDelegate.ts
import CardData from "./CardData";

export interface IGameModelDelegate {
    createCardAtColumn(columnIndex: number, cardData: { suit: number, num: number,isBack:boolean }, position: cc.Vec3, isBottom: boolean): void;
    updateCardSprite(slot: cc.Node, suit: number, num: number): void;
    validateMove(card: CardData, targetCol: cc.Node): boolean;
    moveUpdateData(fromColumn: number, toColumn: number): void;
}