// cat core.js ferramentas/simular-vigor.js | node
// 30 dias, barra inicialmente cheia. Descontar o primeiro dia para medir ritmo sustentável.
{
 const periodo=86400000
 for(const [e,f] of Object.entries(CACA.especies))for(const adicional of (process.env.VARIAR?[0,-2,2]:[0])){
   const n=f.niveis[0],c=Math.max(1,f.vigor+adicional)
   const base=sum(cacaRecursos(n,c,f.encontro?CACA.chefe.recursos:1))
   const linha={e,n,c,adicional,sessao:Math.floor(VIGOR.maximo/c),min:c*VIGOR.regeneraMs/60000,base,porPonto:+(base/c).toFixed(2),xp:Math.round(c*CACA.xpSenhorPorVigor)}
   for(const [perfil,visitas,bebida] of [['casual',1,0],['ativo',3,0],['intensivo',24,0],['pocoes',24,VIGOR.pocaoPorDia]]){
     const w={t:0,jobs:[]}
     let total=0
     for(let d=0;d<31;d++)for(let v=0;v<visitas;v++){
       w.t=d*periodo+v*periodo/visitas
       const gasta=()=>{while(vigorLivre(w)>=c){vigorCobra(w,{vigor:c});if(d)total++}}
       gasta()
       // Frascos de dez. O limite diário pode ultrapassar a capacidade de uma barra.
       if(bebida)while(vigorCabe(w)>=10){vigorSoma(w,10,true);gasta()}
     }
     linha[perfil]=+(total/30).toFixed(2)
   }
   console.log(JSON.stringify(linha))
 }
}
