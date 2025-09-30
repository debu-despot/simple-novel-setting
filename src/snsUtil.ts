import { NSetting } from "./nSetting";

export const MessageType = {
	Update:"Update",
	Convert:"Convert",
	Save:"Save",
} as const;

export type MessageType = (typeof MessageType)[keyof typeof MessageType];

export interface ViewMessage {
	type:MessageType,
	arg: NSetting|undefined,
}

export const postMessageCurry = (post:(p:any)=>any)=>({
	postUpdate:(arg:NSetting|undefined)=>post({type:MessageType.Update,arg}),
	postConvert:(arg:string)=>post({type:MessageType.Convert,arg}),
	postSave:(arg:string)=>post({type:MessageType.Save,arg}),
});

