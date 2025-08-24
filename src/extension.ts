import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    let disposable = vscode.commands.registerCommand(
        'golang-code-extractor.extractToFunction', 
        () => extractSelectionToFunction()
    );

    context.subscriptions.push(disposable);
}

export function deactivate() {}

async function extractSelectionToFunction() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showErrorMessage('No active editor');
        return;
    }

    const document = editor.document;
    if (document.languageId !== 'go') {
        vscode.window.showErrorMessage('This command only works with Go files');
        return;
    }

    const selection = editor.selection;
    if (selection.isEmpty) {
        vscode.window.showErrorMessage('Please select some code first');
        return;
    }

    // Get selected text
    const selectedText = document.getText(selection);
    
    // Prompt user for function name
    const functionName = "ddd"

    try {
        // Analyze selected code to find variables that need to be parameters
        const analysis = analyzeSelectedCode(selectedText, document, selection);
        
        // Generate new function
        const newFunction = generateFunction(functionName, analysis.parameters, selectedText, analysis.returnVariables);
        
        // Get position to insert new function (after current function)
        const insertPosition = findInsertPosition(document, selection.start);
        
        // Replace selection with function call
        const functionCall = generateFunctionCall(functionName, analysis.parameters, analysis.returnVariables);
        
        // Perform edits
        await editor.edit(editBuilder => {
            // Insert new function
            editBuilder.insert(insertPosition, newFunction + '\n\n');
            
            // Replace selected code with function call
            editBuilder.replace(selection, functionCall);
        });

        vscode.window.showInformationMessage(`Successfully extracted to function ${functionName}`);
    } catch (error) {
        vscode.window.showErrorMessage(`Failed to extract function: ${error instanceof Error ? error.message : String(error)}`);
    }
}

function analyzeSelectedCode(selectedText: string, document: vscode.TextDocument, selection: vscode.Selection): {
    parameters: { name: string, type: string }[],
    returnVariables: { name: string, type: string }[]
} {
    // In a real implementation, this would use a Go parser to:
    // 1. Find all variables used in the selection that are defined outside
    // 2. Determine their types
    // 3. Find variables declared in the selection that are used outside
    
    // For this example, we'll return dummy parameters
    return {
        parameters: [
            { name: "param1", type: "string" },
            { name: "param2", type: "int" }
        ],
        returnVariables: [
            { name: "result", type: "bool" }
        ]
    };
}

function generateFunction(functionName: string, parameters: { name: string, type: string }[], body: string, returnVariables: { name: string, type: string }[]): string {
    // Format parameters
    const paramStr = parameters.map(p => `${p.name} ${p.type}`).join(", ");
    
    // Determine return type(s)
    let returnType = "";
    if (returnVariables.length > 0) {
        if (returnVariables.length === 1) {
            returnType = returnVariables[0].type;
        } else {
            const types = returnVariables.map(v => v.type).join(", ");
            returnType = `(${types})`;
        }
    }
    
    // Format return statement
    let returnStatement = "";
    if (returnVariables.length > 0) {
        const returnValues = returnVariables.map(v => v.name).join(", ");
        returnStatement = `\n\treturn ${returnValues}`;
    }
    
    // Indent body properly
    const indentedBody = body.split('\n').map(line => `\t${line}`).join('\n');
    
    // Return full function
    return `func ${functionName}(${paramStr}) ${returnType} {
${indentedBody}${returnStatement}
}`;
}

function generateFunctionCall(functionName: string, parameters: { name: string, type: string }[], returnVariables: { name: string, type: string }[]): string {
    const args = parameters.map(p => p.name).join(", ");
    let call = `${functionName}(${args})`;
    
    if (returnVariables.length > 0) {
        const returnVars = returnVariables.map(v => v.name).join(", ");
        call = `${returnVars} := ${call}`;
    }
    
    return call;
}

function findInsertPosition(document: vscode.TextDocument, position: vscode.Position): vscode.Position {
    // In a real implementation, this would find the end of the current function
    // For simplicity, we'll insert after the current line
    return new vscode.Position(position.line -5 , 0);
}
