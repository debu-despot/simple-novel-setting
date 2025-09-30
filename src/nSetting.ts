export const Extension = ".nsetting";

export interface RubyPair{
	write:string,
	read:string,
}

export interface NSetting {
	enableInsertIndentation: boolean,
	enableConvertRuby: boolean,
	rubyFormat: string,
	rubyPairList:RubyPair[],
	enableDeleteComment:boolean,

}

const isRubyPair = (obj: any): obj is RubyPair =>
    typeof obj === 'object' &&
    typeof obj.write === 'string' &&
    typeof obj.read === 'string';

export const isNSetting = (obj: any): obj is NSetting =>
    typeof obj === 'object' &&
    typeof obj.enableInsertIndentation === 'boolean' &&
    typeof obj.enableConvertRuby === 'boolean' &&
    typeof obj.rubyFormat === 'string' &&
    Array.isArray(obj.rubyPairList) &&
    obj.rubyPairList.every(isRubyPair) &&
    typeof obj.enableDeleteComment === 'boolean';

export const defaultNSetting: NSetting = {
	enableInsertIndentation: true,
	enableConvertRuby: true,
	rubyFormat: "[[rb:書き > 読み]]",
	rubyPairList:[
		{write:"無限の剣製",read:"Unlimited Blade Works"},
		{write:"天の杯",read:"Heaven's Feel"},
	],
	enableDeleteComment:true,
}

export const snsConfig ={
	defaultNSetting : "Simple Novel Setting.Default Setting",
} as const;