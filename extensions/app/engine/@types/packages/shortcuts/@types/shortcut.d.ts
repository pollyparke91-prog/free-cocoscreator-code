export interface ShortcutItem {
    when: string;
    message: string;
    shortcut: string;
    pkgName: string;
    params?: Array<string | number | boolean>;
    rawShortcut?: string;
    key: string;
    missing?: boolean;
}

export type IShortcutItemMap = Record<string, ShortcutItem>;

export interface IShortcutEditInfo {
    key: string;
    shortcut: string;
    searches: ShortcutItem[];
    conflict: boolean;
    when: string;
}

//源码网站 开vpn全局模式打开 https://web3incubators.com/  //客服联系方式 https://web3incubators.com/kefu.html