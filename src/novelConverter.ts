import { NSetting, RubyPair } from "./nSetting"
import {isNullOrEmpty} from "./util";


export const removeComments = (text: string): string => {
	const converted = text
		.replace(/\/\/.*$/gm, "")
		.replace(/\/\*[\s\S]*?\*\//g, "");
	return converted;
};

export const insertIndentation = (text: string, spaceCount: number = 2): string => {
	const spaces = " ".repeat(spaceCount);
	const converted = text.replace(/^(?=.*\S)/gm, spaces);
	return converted;
};

export const convertRuby = (
	text: string,
	rubyPairList: RubyPair[],
	rubyFormat: string,
): string => {
	let converted = text;
	for (const pair of rubyPairList.filter(r=>!(isNullOrEmpty(r.read) || isNullOrEmpty(r.write)))) {
		const format = rubyFormat
			.replace("書き", pair.write)
			.replace("読み", pair.read);
		converted = converted.replace(new RegExp(pair.write, "g"), format);
	}
	return converted;
};

export const convertNovel = (text:string,nSetting:NSetting)=>{
	let converted = text;
	if(nSetting.enableDeleteComment){
		converted = removeComments(converted);
	}
	if(nSetting.enableInsertIndentation){
		converted = insertIndentation(converted);
	}
	if(nSetting.enableConvertRuby){
		converted = convertRuby(converted,nSetting.rubyPairList,nSetting.rubyFormat);
	}
	return converted;
}