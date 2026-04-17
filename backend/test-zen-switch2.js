const { ZenEngine } = require('@gorules/zen-engine'); 
const engine = new ZenEngine(); 
engine.createDecision(Buffer.from(JSON.stringify({
  nodes: [
    {id:'1', type:'inputNode', name:'i', position:{x:0,y:0}}, 
    {id:'2', type:'switchNode', name:'s', position:{x:0,y:0}, content: {
      hitPolicy: 'first', 
      statements: [
        {id:'s1', condition: '$.isValid == true'}, 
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
}))).evaluate({isValid: true}).then(r => console.log(r.result));
