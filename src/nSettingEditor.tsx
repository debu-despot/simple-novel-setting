import "vscode-webview";
import { ReactNode, useState, useEffect } from "react";
import { MessageType, postMessageCurry, ViewMessage } from "./snsUtil";
import { NSetting, RubyPair, defaultNSetting } from "./nSetting";
import * as React from "react";
import * as styles from './scss/SnsEditor.module.scss';

const vscode = acquireVsCodeApi();

export const NSettingEditor = () => {

	const { postConvert, postUpdate ,postSave} = postMessageCurry(vscode.postMessage);
	const [nSetting, setNSetting] = useState<NSetting>(defaultNSetting);
	const [isComposing, setIsComposing] = useState(false);
	
	useEffect(() => {
		window.addEventListener("message", e => {
			const mesasge = e.data as ViewMessage;
			switch (mesasge.type) {
				case MessageType.Update:
					if (mesasge.arg !== undefined) {
						const ns = mesasge.arg;
						console.log(ns);
						setNSetting(ns);
					}
					break;
			}
		});
		postUpdate(undefined);
	}, []);

	const updateNSetting = (ns:NSetting,force = false)=>{
		if(isComposing&&!force){
			setNSetting(ns);
			return;
		}
		postUpdate(ns);
	}

	const getValueString = (name: keyof NSetting) => typeof nSetting[name] === "string" ? nSetting[name] : undefined;
	const getChecked = (name: keyof NSetting) => typeof nSetting[name] === "boolean" ? nSetting[name] : undefined;
	
	const createUpdatingTextInput=(name:keyof NSetting|undefined,value:string|undefined,onChange:(e:React.SyntheticEvent<HTMLInputElement>,force?:boolean)=>void)=>
		<input type="text" name={name} value={value}
			onChange={onChange}
			onCompositionStart={() => setIsComposing(true)}
			onCompositionEnd={(e) => {
				setIsComposing(false);
				onChange(e,true);
			}}
		/>

	const onChangeInputElement = (element: "checked" | "value") => (e: React.SyntheticEvent<HTMLInputElement>,force?:boolean) => {
		const target = e.target as HTMLInputElement;
		const name = target.name;
		const value = target[element];
		//console.log(`${name}:${value}`);
		const n = {
			...nSetting,
			[name]: value
		};
		updateNSetting(n,force);
	}

	const createInputElement = (type: "text" | "checkbox") => (label: string, name: keyof NSetting) =>{
		const isText =  type === "text";
		const onChange = onChangeInputElement(isText ? "value":"checked");
		const input = isText ? 
			createUpdatingTextInput(name,getValueString(name),onChange) : 
			<input
				type={type} name={name} onChange={onChangeInputElement("checked")}
				value={getValueString(name)}
				checked={getChecked(name)} 
			/>;


		return (<p className={styles.inputElement}>
			<label>
				{label} : {input}
			</label>
		</p>);
	}
		

	const itemChecknox = createInputElement("checkbox");
	const itemText = createInputElement("text");

	const updateRubyPairList = (rpList: RubyPair[],force=false) => {
		const n = {
			...nSetting,
			rubyPairList: rpList,
		}
		updateNSetting(n,force);
	}

	

	const pair = (p: RubyPair, i: number) =>{
		
		const inputRead = createUpdatingTextInput(undefined,p.read,
			(e,force)=>updateRubyPairList(nSetting.rubyPairList.map((r, j) => ({
				read: i === j ? (e.target as HTMLInputElement).value : r.read,
				write: r.write,
			})),force))
		
		const inputWrite = createUpdatingTextInput(undefined,p.write,
			(e,force)=>updateRubyPairList(nSetting.rubyPairList.map((r, j) => ({
				read: r.read,
				write: i === j ? (e.target as HTMLInputElement).value : r.write,
			})),force))

		return (<div className={styles.rubyPair} key={i}>
			◯ 読み 
			<br />
			{inputRead}
			<br />
			◯ 書き  
			<br />
			{inputWrite}
			<br />
			<p>
				<button onClick={e =>updateRubyPairList(nSetting.rubyPairList.filter((r, j) => i !== j))}>
					削除
				</button>
			</p>
		</div>);
	}
	
	const addRubyPair =()=>updateRubyPairList([...nSetting.rubyPairList,{read:"",write:""}]);

	return (
		<div className={styles.ohoho}>
			<p>n settting!</p>
			<textarea name="" id="" value={JSON.stringify(nSetting)} readOnly></textarea>
			<div>
				<h1>Sinple Nobel Setting</h1>
				{itemChecknox("コメントを削除する", "enableDeleteComment")}
				{itemChecknox("行頭に空白を入れる", "enableInsertIndentation")}
				{itemChecknox("ルビを振る", "enableConvertRuby")}
				{itemText("ルビのフォーマット", "rubyFormat")}
			</div>
			<div className={styles.rubyList}>
				<h2>ルビリスト</h2>
				{nSetting.rubyPairList.map((p, i) => pair(p, i))}
				<p><button onClick={addRubyPair}>追加</button></p>
			</div>
			<div>
				<p className={styles.button}>
				<button onClick={()=>postSave("")}>保存</button>
			</p>
			</div>
		</div>
	);
}