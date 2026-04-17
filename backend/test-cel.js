const { ZenEngine } = require('@gorules/zen-engine'); 
const engine = new ZenEngine(); 
const testObj = {
  context: { existingMrn: null, isDuplicate: false, nextMrnNumber: 1 },
  errors: [],
  isValid: true,
  patient: {
    address: { buildingName: "1", city: "Alpha", doorNo: "1", state: "Beta", streetName: "1" },
    dob: "1990-01-01",
    email: "john@doe.com",
    firstName: "John"
  }
};

const run = async (cond) => {
  const d = engine.createDecision(Buffer.from(JSON.stringify({
    nodes: [
      {id:'1', type:'inputNode', name:'i', position:{x:0,y:0}}, 
      {id:'2', type:'switchNode', name:'s', position:{x:0,y:0}, content: {
        hitPolicy: 'first', 
        statements: [
          {id:'s1', condition: cond}, 
          {id:'s2', condition: 'true'}
        ]
      }}, 
      {id:'3', type:'outputNode', name:'o1', position:{x:0,y:0}}, 
      {id:'4', type:'outputNode', name:'o2', position:{x:0,y:0}}
    ], 
    edges:[
      {id:'e1', sourceId:'1', targetId:'2'}, 
      {id:'e2', sourceId:'2', targetId:'3', sourceHandle:'s1'}, 
      {id:'e3', sourceId:'2', targetId:'4', sourceHandle:'s2'}
    ]
  })));
  let r = await d.evaluate(testObj);
  console.log(`Condition: ${cond} -> Routed to: ${r.result.isValid ? 's1 (via o1/o2... wait)' : 's2'}`);
  // Let's modify edges to send a clear message:
};

const runProper = async (cond) => {
  const d = engine.createDecision(Buffer.from(JSON.stringify({
    nodes: [
      {id:'1', type:'inputNode', name:'i', position:{x:0,y:0}}, 
      {id:'2', type:'switchNode', name:'s', position:{x:0,y:0}, content: {
        hitPolicy: 'first', 
        statements: [
          {id:'s1', condition: cond}, 
          {id:'s2', condition: 'true'}
        ]
      }}, 
      {id:'3', type:'functionNode', name:'f1', position:{x:0,y:0}, content: "function handler(input){return {path:'s1'}}"}, 
      {id:'4', type:'functionNode', name:'f2', position:{x:0,y:0}, content: "function handler(input){return {path:'s2'}}"},
      {id:'5', type:'outputNode', name:'o', position:{x:0,y:0}}
    ], 
    edges:[
      {id:'e1', sourceId:'1', targetId:'2'}, 
      {id:'e2', sourceId:'2', targetId:'3', sourceHandle:'s1'}, 
      {id:'e3', sourceId:'2', targetId:'4', sourceHandle:'s2'},
      {id:'e4', sourceId:'3', targetId:'5'},
      {id:'e5', sourceId:'4', targetId:'5'}
    ]
  })));
  let r = await d.evaluate(testObj);
  console.log(`Condition: ${cond} -> Path: ${r.result.path}`);
};

runProper('$.isValid == true').catch(console.error);
runProper('isValid == true').catch(console.error);
runProper('$.isValid').catch(console.error);
runProper('isValid').catch(console.error);
runProper('len($.errors) == 0').catch(console.error);
