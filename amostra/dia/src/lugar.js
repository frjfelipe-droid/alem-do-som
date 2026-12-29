// o que os heróis (Rubro, Titã, troca de roupa) precisam saber do lugar onde estão. Cada página diz no começo: a cidade de dia (rio, prédio que quebra, espaço) ou a cidade à noite do jogo
export let noRio=()=>false,NIV=-99,vizinhos=()=>[],chaoCidade=()=>0,splash=()=>0,estoura=()=>0,ES={on:0,a:0};
export const usaLugar=o=>{if('noRio'in o)noRio=o.noRio;if('NIV'in o)NIV=o.NIV;if('vizinhos'in o)vizinhos=o.vizinhos;if('chaoCidade'in o)chaoCidade=o.chaoCidade;if('splash'in o)splash=o.splash;if('estoura'in o)estoura=o.estoura;if('ES'in o)ES=o.ES};
