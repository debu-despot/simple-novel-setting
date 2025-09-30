// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import {NSettingEditorProvider,getActiveNSettingDocument} from "./nSettingEditorProvider"
import { defaultNSetting, isNSetting, NSetting, snsConfig ,Extension} from './nSetting';
import * as novelConverter from "./novelConverter"

const encoding = "utf-8"

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "simple-novel-setting" is now active!');

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposableConvertNovel = vscode.commands.registerCommand('simple-novel-setting.convertNovel',convertNovel);
	const disposableOpenNsetting = vscode.commands.registerCommand('simple-novel-setting.openNsetting',openNSetting);

	context.subscriptions.push(disposableConvertNovel);
	context.subscriptions.push(disposableOpenNsetting);
	context.subscriptions.push(NSettingEditorProvider.register(context));

}

const getDocument=()=>{
	const document = vscode.window.activeTextEditor?.document;
	const isTxtOrMd = ["plaintext", "markdown"].some(s=>s===document?.languageId);

	if(!document|| !isTxtOrMd || document.isUntitled){
		vscode.window.showErrorMessage("not a proper file.");
		return undefined;
	}
	return document;
}

const openNSetting = async ()=>{

	const document = getDocument();
	if(!document){
		return;
	}

	const nSettingFile = vscode.Uri.file(document.fileName+".nsetting");
	//const nSettingDocument = await vscode.workspace.openTextDocument(nSettingFile.with({ scheme: 'untitled' }));

	const openTextDocument = async ()=>{
		try {
			return await vscode.workspace.openTextDocument(nSettingFile);
		} catch (e) {
			const doc = await vscode.workspace.openTextDocument(nSettingFile.with({ scheme: 'untitled' }));
			const nSetting =  vscode.workspace.getConfiguration().get<NSetting>(snsConfig.defaultNSetting,defaultNSetting);
			const blob = Buffer.from(JSON.stringify(nSetting));
			vscode.workspace.fs.writeFile(nSettingFile,blob);
			return doc;
		}
	}
	const _ = await openTextDocument();
	vscode.commands.executeCommand("vscode.openWith",nSettingFile,NSettingEditorProvider.viewType);
}

const readNSettingFile =async (uri:vscode.Uri)=>{
	try{
		const json =(await vscode.workspace.fs.readFile(uri)).toString();
		const n =  JSON.parse(json);
		if(isNSetting(n)){
			return n;
		}
	}catch{
		vscode.window.showErrorMessage(`.nsetting file is missing or improper`);
	}
}

const convertNovel=async ()=>{
	vscode.window.showInformationMessage('Hello World from Simple Novel Setting!');
	const activeNSettingDocument = getActiveNSettingDocument();
	const isNSetting = activeNSettingDocument !== undefined;
	

	let nSetting : NSetting|undefined;
	let content:string;
	let contentUri:vscode.Uri;

	if(isNSetting){
		const document = activeNSettingDocument;
		nSetting = await readNSettingFile(document.uri);
		contentUri =  vscode.Uri.file(document.uri.path.replace(Extension,""));
		const data = await vscode.workspace.fs.readFile(contentUri);
		content = new TextDecoder(encoding).decode(data);
	}else{
		const activeTextEditor = vscode.window.activeTextEditor;
		if (!activeTextEditor){
			vscode.window.showErrorMessage('unopened editor');
			return;
		}
		const document = activeTextEditor.document;
		contentUri = document.uri;
		content = document.getText();
		const nSettingFile = vscode.Uri.file(document.fileName+Extension);
		nSetting = await readNSettingFile(nSettingFile);
	}
	if(!nSetting){
		vscode.window.showErrorMessage('not found nsetting file');
		return;
	} 
	const writeFile = async (str:string,url:vscode.Uri)=>{
		const buf = new TextEncoder().encode(str);
		await vscode.workspace.fs.writeFile(url,buf);
	};

	const bkUri = vscode.Uri.file(`${contentUri.path}.bk`);
	await writeFile(content,bkUri);
	const convertedText = novelConverter.convertNovel(content,nSetting);
	await writeFile(convertedText,contentUri);
	await vscode.workspace.openTextDocument(contentUri);
	await vscode.window.showTextDocument(contentUri);
}

// This method is called when your extension is deactivated
export function deactivate() {}
