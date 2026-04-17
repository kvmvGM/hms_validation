const { ZenEngine } = require('@gorules/zen-engine');
const engine = new ZenEngine();

const runTest = async (condition) => {
  const content = {
    nodes: [
      { id: "1", type: "inputNode", name: "input", position: { x: 0, y: 0 } },
      { id: "2", type: "switchNode", name: "switch", position: { x: 100, y: 0 }, content: {
          hitPolicy: "first",
          statements: [
            { id: "s1", condition: condition },
            { id: "s2", condition: "true" }
          ]
      } },
      { id: "3", type: "outputNode", name: "valid", position: { x: 200, y: 0 } },
      { id: "4", type: "outputNode", name: "invalid", position: { x: 200, y: 100 } }
    ],
    edges: [
      { id: "e1", sourceId: "1", targetId: "2" },
      { id: "e2", sourceId: "2", targetId: "3", sourceHandle: "s1" },
      { id: "e3", sourceId: "2", targetId: "4", sourceHandle: "s2" }
    ]
  };
  
  const d = engine.createDecision(Buffer.from(JSON.stringify(content)));
  try {
     let res = await d.evaluate({ errors: [] });
     console.log("Success with condition:", condition, "-> routed to", res.result);
  } catch(e) {
     console.log("Failed with condition:", condition, e.message);
  }
};

runTest('len($.errors) == 0');
runTest('count($.errors) == 0');
runTest('$.errors == []');
runTest('$.errors.length == 0');
