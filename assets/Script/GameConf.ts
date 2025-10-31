export const enum JarType{
    Orange = 0,
    Pink = 1,
    Green = 2
}
export class GameConf{
    public static cardX = 4
    /**卡牌Y间隔 */
    public static YGap = 75
    
    public static suitArr = ['fangkuai','heitao','hongtao','meihua']

}
export class CardConfData{

}

window['GameConf'] = GameConf
window['CardConfData'] = CardConfData