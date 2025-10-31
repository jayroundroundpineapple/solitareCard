
const { ccclass, property } = cc._decorator;

@ccclass
export default class RESSpriteFrame extends cc.Component {
    public static instance: RESSpriteFrame;


    @property(cc.Prefab)
    public cardPre:cc.Prefab = null
    @property({ type: cc.SpriteFrame })
    public cardBack: cc.SpriteFrame = null;
    //声音
    @property({ type: cc.AudioClip })
    public clickAudioClip: cc.AudioClip = null;
    @property({ type: cc.AudioClip })
    public bgmAudioClip: cc.AudioClip = null;
    @property({ type: cc.AudioClip })
    public numberAddAudioClip: cc.AudioClip = null;
    @property({ type: cc.AudioClip })
    public comeOutAudioClip: cc.AudioClip = null;
    @property({ type: cc.AudioClip })
    public cherrUpAudioClip: cc.AudioClip = null;
    @property({ type: cc.AudioClip })
    public errorAudioClip: cc.AudioClip = null;
    @property({ type: cc.AudioClip })
    public countTimeAudioClip: cc.AudioClip = null;
    @property({ type: cc.AudioClip })
    public cardAudioClip: cc.AudioClip = null;
    onLoad() {
        RESSpriteFrame.instance = this;
    }
    
}
