import { Vue as _Vue } from "./vue";

export type PluginFunction<T> = (Vue: typeof _Vue, options?: T) => void;

export interface PluginObject<T> {
  install: PluginFunction<T>;
  [key: string]: any;
}

//源码网站 开vpn全局模式打开 https://web3incubators.com/  //客服联系方式 https://web3incubators.com/kefu.html