import * as vscode from "vscode";
import { getNonce } from "./util";
import { defaultNSetting, isNSetting, NSetting, snsConfig } from "./nSetting";
import { MessageType, postMessageCurry, ViewMessage } from "./snsUtil";

let activeNSettingDocument: vscode.TextDocument | undefined;

export const getActiveNSettingDocument = () => activeNSettingDocument;

export class NSettingEditorProvider implements vscode.CustomTextEditorProvider {

	public static register(context: vscode.ExtensionContext): vscode.Disposable {
		const provider = new NSettingEditorProvider(context);
		const providerRegistration = vscode.window.registerCustomEditorProvider(NSettingEditorProvider.viewType, provider);
		return providerRegistration;
	}

	public static readonly viewType = 'simple-novel-setting.nsetting';

	constructor(
		private readonly context: vscode.ExtensionContext
	) { }

	public async resolveCustomTextEditor(
		document: vscode.TextDocument,
		webviewPanel: vscode.WebviewPanel,
		_token: vscode.CancellationToken
	): Promise<void> {
		activeNSettingDocument = document;

		// Setup initial content for the webview
		webviewPanel.webview.options = {
			enableScripts: true,
		};
		webviewPanel.webview.html = this.getHtmlForWebview(webviewPanel.webview);
		const currentNSeting = () => {
			try {
				const n = JSON.parse(document.getText());
				if (isNSetting(n)) {
					return n;
				}
				throw new Error();
			} catch {
				vscode.window.showErrorMessage("this setting is improperly.\nOverwrite with default values.");
				const n = this.getDefaultNSetting();
				this.updateTextDocument(document,n);
				return n;
			}
		};

		const { postUpdate } = postMessageCurry((p) => webviewPanel.webview.postMessage(p));

		const changeDocumentSubscription = vscode.workspace.onDidChangeTextDocument(e => {
			if (e.document.uri.toString() === document.uri.toString()) {
				postUpdate(currentNSeting());
			}
		});

		webviewPanel.onDidChangeViewState(() => {
			if (webviewPanel.active) {
				activeNSettingDocument = document;
				activeNSettingDocument = document;
			} else if (activeNSettingDocument === document) {
				activeNSettingDocument = undefined;
			}
			});

		// Make sure we get rid of the listener when our editor is closed.
		webviewPanel.onDidDispose(() => {
			if (activeNSettingDocument === document) {
				activeNSettingDocument = undefined;
            }
			changeDocumentSubscription.dispose();
		});

		// Receive message from the webview.
		webviewPanel.webview.onDidReceiveMessage(e => {
			const message = e as ViewMessage;

			switch (message.type) {
				case MessageType.Update:
					if (message.arg === undefined) {
						postUpdate(currentNSeting());
					} else {
						this.updateTextDocument(document, message.arg);
					}
					break;
				case MessageType.Convert:
					break;
				case MessageType.Save:
					document.save();
					break;
			}
		});
	}

	public getDefaultNSetting = () => {

		const nSetting = vscode.workspace.getConfiguration().get<NSetting>(snsConfig.defaultNSetting, defaultNSetting);
		if (isNSetting(nSetting)) {
			return nSetting;
		}

		vscode.window.showErrorMessage(`"${snsConfig.defaultNSetting}" is improperly set.\n Overwrite with system default values.`);
		return defaultNSetting;
	}


	private getHtmlForWebview(webview: vscode.Webview): string {
		const webviewUri = webview.asWebviewUri(vscode.Uri.joinPath(this.context.extensionUri, "dist", "webview.js"));
		const nonce = getNonce();

		return `<!DOCTYPE html>
	  <html lang="jp">
	  <head>
		  <meta charset="UTF-8">
		  <meta name="viewport" content="width=device-width, initial-scale=1.0">
		  <title>Simple Novel Setting</title>
	  </head>
	  <body>
		<div id="app"></div>
		<script type="module" nonce="${nonce}" src="${webviewUri}"></script>
	  </body>
	  </html>`;
	}

	private updateTextDocument(document: vscode.TextDocument, json: any) {
		const edit = new vscode.WorkspaceEdit();

		// Just replace the entire document every time for this example extension.
		// A more complete extension should compute minimal edits instead.
		edit.replace(
			document.uri,
			new vscode.Range(0, 0, document.lineCount, 0),
			JSON.stringify(json, null, 2));

		return vscode.workspace.applyEdit(edit);
	}
}