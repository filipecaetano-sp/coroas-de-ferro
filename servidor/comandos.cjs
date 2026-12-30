'use strict'
// Ordens que uma conta pode dar. Todas passam pelas regras do motor. `admin` não está aqui: no reino online ela não existe.
exports.permitidos = new Set(
  ('build relocate demolish train tech heal trap collect collectUnit cancel boost recall redirect march fav skip reward pending aid finish goal promote specialize ' +
    'signup join support give help tax fortify supply pact offer talent repair useItem dailyItem claimDaily claimWeekly claimLord royalAppoint capitalWithdraw ' +
    'legado formation allianceBuy send rallyStart rallyJoin rallyCancel rallyLeave contract wish wishPaid equip unequip forge enhance salvage combine ' +
    'allyCouncil allyAid allyCreate allyRequest allyWithdraw allyLeave allyAccept allyReject allyInvite allyAnswer allyKick allyRole allyTransfer allyOpen allyDiplomacy agenda agendaCancelar troca caca vip post story perfil loja').split(' '),
)
// Nestes comandos `i` é a posição de um jogador na tela de quem pede.
exports.miraMembro = new Set('allyAid allyAccept allyReject allyInvite allyKick allyRole allyTransfer'.split(' '))
