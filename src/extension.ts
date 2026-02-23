// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';



export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand(
    'import-sorter.sortImportsByLength',
    async () => {
      const editor = vscode.window.activeTextEditor;

      if (!editor) {
        vscode.window.showErrorMessage('No active editor');
        return;
      }

      const document = editor.document;
      const text = document.getText();
      const lines = text.split('\n');

      // 1️⃣ Preserve top directives like "use client" / "use server"
      let index = 0;
      const topDirectives: string[] = [];

      while (
        index < lines.length &&
        (
          lines[index].trim() === '"use client";' ||
          lines[index].trim() === "'use client';" ||
          lines[index].trim() === '"use server";' ||
          lines[index].trim() === "'use server';" ||
          lines[index].trim() === '' // allow empty line after directive
        )
      ) {
        topDirectives.push(lines[index]);
        index++;
      }

      // 2️⃣ Collect import block (only consecutive imports)
      const importStart = index;
      const importLines: string[] = [];

      while (
        index < lines.length &&
        lines[index].trim().startsWith('import')
      ) {
        importLines.push(lines[index]);
        index++;
      }

      if (importLines.length === 0) {
        vscode.window.showInformationMessage('No import block found');
        return;
      }

      // 3️⃣ Sort imports by length
      importLines.sort((a, b) => a.length - b.length);

      // 4️⃣ Rebuild file WITHOUT touching rest of code
      const remainingLines = lines.slice(index);

      const newContent = [
        ...topDirectives,
        ...importLines,
        ...remainingLines,
      ].join('\n');

      const fullRange = new vscode.Range(
        document.positionAt(0),
        document.positionAt(text.length)
      );

      const edit = new vscode.WorkspaceEdit();
      edit.replace(document.uri, fullRange, newContent);
      await vscode.workspace.applyEdit(edit);

      vscode.window.showInformationMessage(
        'Imports sorted (use client preserved) 🚀'
      );
    }
  );

  context.subscriptions.push(disposable);
}

export function deactivate() {}

