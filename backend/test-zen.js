const { ZenEngine } = require('@gorules/zen-engine');
const engine = new ZenEngine();

const runTest = async (code) => {
  const content = {
    nodes: [
      { id: "1", type: "inputNode", name: "input", position: { x: 0, y: 0 } },
      { id: "2", type: "functionNode", name: "func", position: { x: 100, y: 0 }, content: code },
      { id: "3", type: "outputNode", name: "out", position: { x: 200, y: 0 } }
    ],
    edges: [
      { id: "e1", sourceId: "1", targetId: "2" },
      { id: "e2", sourceId: "2", targetId: "3" }
    ]
  };
  
  const d = engine.createDecision(Buffer.from(JSON.stringify(content)));
  try {
     let res = await d.evaluate({ hello: 'world' });
     console.log("Success with code:", code.substring(0, 30), "->", res.result);
  } catch(e) {
     console.log("Failed with code:", code.substring(0, 30), e.message);
  }
};

runTest('function handler(input) { return input; }');
runTest('(() => input)();');
runTest('input');
runTest('_');
runTest('let a = 1; a;');
