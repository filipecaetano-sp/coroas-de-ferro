const RULES_VERSION = '2026-12-27.5';
const deepFreeze = (o)=>{
    for (const v of Object.values(o))if (v && typeof v === 'object') deepFreeze(v);
    return Object.freeze(o);
};
const RULES = deepFreeze({
    versao: RULES_VERSION,
    combate: {
        atributos: [
            [
                10,
                6,
                28,
                1,
                12
            ],
            [
                16,
                5,
                28,
                1,
                9
            ],
            [
                19,
                5,
                44,
                1.6,
                17
            ],
            [
                21,
                4,
                48,
                0.6,
                26
            ]
        ],
        contra: [
            2,
            0,
            1,
            -1
        ],
        bonusContra: [
            .44,
            .44,
            .7
        ],
        preferencia: [
            [
                1,
                .5,
                2.25,
                .75
            ],
            [
                2,
                .75,
                .5,
                .5
            ],
            [
                1,
                2.5,
                1.25,
                1.75
            ],
            [
                1,
                1,
                1,
                1
            ]
        ],
        rodadas: 30,
        cercoContraMuro: .5,
        muroPorPonto: .01,
        muroMaximo: .6,
        armadilhaDano: 40,
        armadilhasPorMuro: 50,
        armadilhaTeto: .2,
        armadilhaCusto: [
            10,
            0,
            5,
            2
        ],
        armadilhaSegundos: 6,
        ferirFracao: .75
    },
    tropa: {
        precoDegrau: [
            1,
            1.3,
            1.7,
            2.2,
            2.9,
            3.8,
            5,
            6.5,
            8.5,
            11
        ],
        sustentoPorDegrau: .15,
        curaFracao: .3,
        loteParcela: .4
    },
    mercado: {
        casteloRemetente: 8,
        casteloDestino: 5,
        aliancaHoras: 24,
        capacidade: 5000,
        taxaInicial: .30,
        taxaPorNivel: .007,
        taxaMinima: .05,
        enviosPorDia: 4,
        recebimentoPorCastelo: 20000,
        troca: {
            valor: [
                1,
                1,
                6,
                12
            ],
            taxaInicial: .35,
            taxaPorNivel: .01,
            taxaMinima: .10,
            limitePorNivel: 1200
        }
    },
    teleporte: {
        esperaMs: 1800000,
        inicialCasteloMax: 5,
        distanciaMinima: 2,
        raioAliado: 8,
        raioInimigo: 3,
        ermosCastelo: 12,
        tentativas: 4000
    },
    bonus: {
        producao: {
            pct: .25,
            tetoHoras: 72
        },
        ataque: {
            pct: .1,
            tetoHoras: 12
        },
        defesa: {
            pct: .1,
            tetoHoras: 24
        }
    },
    rota: {
        pesoPorCasa: 4
    },
    cerco: {
        cenaMs: 7000,
        fogoMs: 2700000,
        obraMs: 900000
    },
    mapa: {
        regioes: [
            {
                nome: 'Terras do Reino',
                raio: 75,
                sede: 42,
                guarda: 1,
                material: 1
            },
            {
                nome: 'Marcas',
                raio: 170,
                sede: 96,
                guarda: 1.3,
                material: 2
            },
            {
                nome: 'Ermos',
                raio: 2000,
                sede: 2000,
                guarda: 1.7,
                material: 3
            }
        ],
        quedasPorDia: 6,
        ruinaUmaEm: 41,
        ruinaCastelo: 8,
        ruinasPorDia: 3,
        raioTerritorio: 12,
        bonusColeta: .15
    },
    capital: {
        pontosTorre: .25,
        bonusTorre: .1,
        fadigaPorCoroa: .15,
        fadigaMinima: .55
    },
    alianca: {
        reforcoPorEmbaixada: 300,
        reforcoMs: 14400000,
        criarCastelo: 8,
        custo: [
            20000,
            20000,
            0,
            0
        ],
        maxMembros: 30,
        maxOficiais: 4,
        trocaMs: 3600000,
        historico: 60
    },
    vigor: {
        maximo: 100,
        regeneraMs: 300000,
        teto: 200,
        pocaoPorDia: 150
    },
    cacadas: {
        castelo: 4,
        celula: 12,
        vagas: 3,
        cicloMs: 43200000,
        renasceMs: 5400000,
        folgaCidade: 3,
        raioBusca: 80,
        nivelAcima: 4,
        combateMs: 7000,
        leves: .35,
        ferir: {
            comum: 1,
            encontro: .97
        },
        regioes: [
            [
                4,
                20
            ],
            [
                14,
                36
            ],
            [
                26,
                40
            ]
        ],
        tendencia: 1.9,
        forca: [
            .62,
            2.6
        ],
        pesoClasse: [
            1,
            1.15,
            1.6,
            2
        ],
        especies: {
            lobo: {
                faccao: 'feras',
                castelo: 4,
                vigor: 5,
                niveis: [
                    4,
                    32
                ],
                peso: 3,
                vulto: .8,
                tropa: [
                    0,
                    0,
                    1,
                    0
                ],
                ataque: 0,
                trofeu: 'presa',
                arte: 'fera_lobo'
            },
            batedor: {
                faccao: 'orcs',
                castelo: 4,
                vigor: 5,
                niveis: [
                    4,
                    28
                ],
                peso: 3,
                vulto: .85,
                tropa: [
                    .55,
                    .15,
                    .3,
                    0
                ],
                ataque: 0,
                trofeu: 'insignia',
                arte: 'orc_batedor'
            },
            guerreiro: {
                faccao: 'orcs',
                castelo: 8,
                vigor: 8,
                niveis: [
                    8,
                    40
                ],
                peso: 3,
                vulto: 1.05,
                tropa: [
                    .85,
                    .15,
                    0,
                    0
                ],
                ataque: .04,
                trofeu: 'insignia',
                arte: 'orc_guerreiro'
            },
            arqueiro: {
                faccao: 'orcs',
                castelo: 8,
                vigor: 8,
                niveis: [
                    8,
                    40
                ],
                peso: 3,
                vulto: 1,
                tropa: [
                    .25,
                    .75,
                    0,
                    0
                ],
                ataque: .04,
                trofeu: 'insignia',
                arte: 'orc_arqueiro'
            },
            ogro: {
                faccao: 'orcs',
                castelo: 15,
                vigor: 12,
                niveis: [
                    15,
                    40
                ],
                peso: 2,
                vulto: 1.3,
                tropa: [
                    .45,
                    .1,
                    0,
                    .45
                ],
                ataque: .06,
                trofeu: 'insignia',
                arte: 'orc_ogro'
            },
            chefe: {
                faccao: 'orcs',
                castelo: 15,
                vigor: 14,
                niveis: [
                    15,
                    40
                ],
                peso: 1,
                vulto: 1.5,
                tropa: [
                    .4,
                    .25,
                    .25,
                    .1
                ],
                ataque: .1,
                trofeu: 'insignia',
                arte: 'orc_chefe'
            },
            posto: {
                faccao: 'orcs',
                covil: true,
                castelo: 4,
                vigor: 7,
                niveis: [
                    4,
                    16
                ],
                peso: 3,
                vulto: 1.1,
                tropa: [
                    .6,
                    .2,
                    .2,
                    0
                ],
                ataque: 0,
                trofeu: 'insignia',
                arte: 'covil_posto'
            },
            toca: {
                faccao: 'feras',
                covil: true,
                castelo: 4,
                vigor: 7,
                niveis: [
                    4,
                    16
                ],
                peso: 2,
                vulto: 1.1,
                tropa: [
                    0,
                    0,
                    1,
                    0
                ],
                ataque: 0,
                trofeu: 'presa',
                arte: 'covil_toca'
            },
            acampamento: {
                faccao: 'orcs',
                covil: true,
                castelo: 8,
                vigor: 11,
                niveis: [
                    8,
                    34
                ],
                peso: 3,
                vulto: 1.4,
                tropa: [
                    .6,
                    .35,
                    .05,
                    0
                ],
                ataque: .05,
                trofeu: 'insignia',
                arte: 'covil_acampamento'
            },
            fortaleza: {
                faccao: 'orcs',
                covil: true,
                castelo: 15,
                vigor: 16,
                niveis: [
                    15,
                    40
                ],
                peso: 2,
                vulto: 1.75,
                tropa: [
                    .5,
                    .25,
                    .1,
                    .15
                ],
                ataque: .1,
                trofeu: 'insignia',
                arte: 'covil_fortaleza'
            },
            gigante: {
                faccao: 'ancestrais',
                encontro: true,
                castelo: 18,
                vigor: 20,
                niveis: [
                    18,
                    40
                ],
                vulto: 1.6,
                ataque: .05,
                trofeu: 'runa',
                arte: 'gigante',
                covilArte: 'covil_pico',
                cicloMs: 172800000,
                inicioMs: 28800000,
                permanenciaMs: 129600000,
                assaltos: 12,
                anel: [
                    34,
                    62
                ],
                fases: [
                    {
                        ate: 1,
                        nome: 'Pele de granito',
                        texto: 'A rocha desvia lâminas e flechas; máquinas de cerco ferem melhor.',
                        tropa: [
                            .7,
                            .1,
                            .05,
                            .15
                        ],
                        muro: 18,
                        ataque: 0
                    },
                    {
                        ate: .66,
                        nome: 'Chuva de rochas',
                        texto: 'Arremessa penedos sobre quem fica parado.',
                        tropa: [
                            .35,
                            .15,
                            .05,
                            .45
                        ],
                        muro: 6,
                        ataque: .12
                    },
                    {
                        ate: .33,
                        nome: 'Fúria da montanha',
                        texto: 'A pele rachou: bate mais forte e se defende menos.',
                        tropa: [
                            .45,
                            .05,
                            .3,
                            .2
                        ],
                        muro: 0,
                        ataque: .3
                    }
                ]
            },
            rei: {
                faccao: 'orcs',
                encontro: true,
                castelo: 22,
                vigor: 25,
                niveis: [
                    22,
                    40
                ],
                vulto: 2,
                ataque: .1,
                trofeu: 'cinza',
                arte: 'rei_orc',
                covilArte: 'covil_trono',
                cicloMs: 604800000,
                inicioMs: 86400000,
                permanenciaMs: 259200000,
                assaltos: 30,
                anel: [
                    30,
                    54
                ],
                fases: [
                    {
                        ate: 1,
                        nome: 'Guarda das Cinzas',
                        texto: 'A guarda fecha os escudos em volta do trono.',
                        tropa: [
                            .8,
                            .15,
                            0,
                            .05
                        ],
                        muro: 10,
                        ataque: 0
                    },
                    {
                        ate: .66,
                        nome: 'Cavaleiros em brasa',
                        texto: 'Lobos de guerra investem contra os arqueiros.',
                        tropa: [
                            .25,
                            .1,
                            .65,
                            0
                        ],
                        muro: 0,
                        ataque: .15
                    },
                    {
                        ate: .33,
                        nome: 'Coroa partida',
                        texto: 'O próprio rei desce do trono. Nenhum golpe seu é leve.',
                        tropa: [
                            .4,
                            .2,
                            .25,
                            .15
                        ],
                        muro: 0,
                        ataque: .35
                    }
                ]
            }
        },
        recursos: [
            5,
            2
        ],
        partilha: [
            .36,
            .36,
            .18,
            .1
        ],
        fartura: {
            vitorias: 2,
            fator: 5
        },
        trofeuPorVigor: .13,
        achadoPorVigor: 3,
        achadosPorDia: 6,
        achados: [
            {
                ate: 9,
                itens: [
                    'speed300',
                    'wood500',
                    'food500',
                    'xp20',
                    'mat1'
                ]
            },
            {
                ate: 19,
                itens: [
                    'speed300',
                    'wood500',
                    'xp20',
                    'mat2',
                    'mat1',
                    'food500'
                ]
            },
            {
                ate: 29,
                itens: [
                    'build900',
                    'xp20',
                    'mat2',
                    'mat1',
                    'xp100',
                    'xp20'
                ]
            },
            {
                ate: 40,
                itens: [
                    'build900',
                    'mat3',
                    'xp100',
                    'mat2',
                    'xp100',
                    'mat2'
                ]
            }
        ],
        xpSenhorPorVigor: 1,
        xpComandantePorVigor: 1.2,
        chefe: {
            anelProvincia: [
                12,
                34
            ],
            recursos: 1.8,
            vitoria: 1.25,
            trofeus: 14,
            danoMinimo: .01,
            rivalAssaltos: 2,
            historico: 6,
            faixas: [
                {
                    de: .01,
                    itens: {
                        speed300: 1
                    }
                },
                {
                    de: .05,
                    itens: {
                        speed300: 2,
                        mat2: 1
                    }
                },
                {
                    de: .15,
                    itens: {
                        build900: 1,
                        mat3: 1
                    }
                },
                {
                    de: .35,
                    itens: {
                        mat2: 1,
                        xp100: 1
                    }
                }
            ],
            baixas: .4,
            conjunto: .08
        },
        primeira: {
            comum: {
                vigor10: 1,
                xp20: 2
            },
            covil: {
                vigor10: 1,
                speed300: 2
            },
            encontro: {
                vigor50: 1,
                mat4: 1,
                speed3600: 1
            }
        },
        saber: {
            graus: [
                1,
                10,
                40,
                120,
                300
            ],
            ataque: .01
        },
        contratos: {
            vigor: [
                25,
                .8
            ],
            recompensas: [
                {
                    speed300: 2
                },
                {
                    presa: 3,
                    xp20: 1
                },
                {
                    insignia: 3,
                    mat1: 1
                }
            ],
            todos: {
                vigor10: 1,
                speed300: 1
            }
        },
        semana: {
            vigor: 300,
            vitorias: 20,
            recompensas: [
                {
                    vigor25: 1,
                    mat2: 1
                },
                {
                    insignia: 10,
                    speed3600: 1
                },
                {
                    mat2: 2,
                    presa: 10
                }
            ],
            todos: {
                vigor25: 1,
                mat3: 1
            }
        },
        invasao: {
            dia: 4,
            duracaoMs: 259200000,
            cicloMs: 21600000,
            metas: [
                6,
                20,
                45
            ],
            recompensas: [
                {
                    vigor10: 1,
                    insignia: 4
                },
                {
                    speed3600: 1,
                    insignia: 8,
                    mat2: 1
                },
                {
                    vigor25: 1,
                    mat3: 1,
                    insignia: 15
                }
            ]
        },
        loja: [
            {
                id: 'mat2',
                n: 1,
                custo: {
                    presa: 10,
                    insignia: 5
                },
                semana: 4
            },
            {
                id: 'vigor25',
                n: 1,
                custo: {
                    presa: 20
                },
                semana: 2
            },
            {
                id: 'speed3600',
                n: 1,
                custo: {
                    insignia: 24
                },
                semana: 1
            },
            {
                id: 'mat3',
                n: 1,
                custo: {
                    insignia: 36,
                    presa: 12
                },
                semana: 2
            },
            {
                id: 'buffAtk1',
                n: 1,
                custo: {
                    presa: 24
                },
                semana: 2
            },
            {
                id: 'mat4',
                n: 1,
                custo: {
                    insignia: 30,
                    runa: 4
                },
                semana: 1
            },
            {
                id: 'mat5',
                n: 1,
                custo: {
                    runa: 8,
                    cinza: 6
                },
                semana: 1
            },
            {
                id: 'stone1250',
                n: 1,
                custo: {
                    insignia: 6
                },
                semana: 8
            },
            {
                id: 'iron625',
                n: 1,
                custo: {
                    insignia: 8
                },
                semana: 8
            }
        ],
        historico: 24
    },
    salao: {
        preparoMin: [
            5,
            10,
            30
        ],
        participantes: 10,
        capacidadePorNivel: .1
    },
    poco: {
        desejosBase: 1,
        niveisPorDesejo: 7,
        desejosMax: 5,
        pagosPorDia: 20,
        custo: [
            20000,
            20000,
            0,
            0
        ],
        crescimento: 1.15,
        chances: [
            60,
            25,
            10,
            4,
            1
        ]
    },
    equipamento: {
        base: [
            .005,
            .008,
            .012,
            .017,
            .023
        ],
        porTier: .15,
        porAprimoramento: .06,
        conjunto: [
            .03,
            .08
        ],
        teto: [
            .35,
            .35,
            .30,
            .45
        ],
        nivelSenhor: [
            1,
            10,
            20,
            30,
            40
        ],
        forjaPorTier: [
            1,
            7,
            13,
            20,
            27
        ],
        forjaPorRaridade: [
            1,
            5,
            11,
            17,
            24
        ],
        materiais: 4,
        custo: [
            30000,
            30000,
            0,
            0
        ],
        porRaridade: 4,
        tempoBase: 600,
        custoAprimorar: [
            8000,
            8000,
            0,
            0
        ],
        aprimoramentoMax: 10,
        fundir: 4,
        desmanche: 2,
        maximo: 60
    },
    maestria: {
        requisitos: [
            21,
            23,
            25,
            28,
            26,
            29
        ],
        porNivel: .02,
        leitosPorNivel: .03,
        marchaPorNivel: .02,
        custoBase: [
            600000,
            600000,
            60000,
            6000
        ],
        crescimento: 1.35,
        tempoBase: 86400,
        tempoPasso: 43200
    },
    historia: {
        comidaPrimeiraFazenda: 350,
        capitulos: [
            {
                recursos: [
                    500,
                    500,
                    0,
                    0
                ],
                acelerador: 2
            },
            {
                recursos: [
                    1500,
                    1500,
                    500,
                    0
                ],
                acelerador: 3
            },
            {
                recursos: [
                    3000,
                    3000,
                    1000,
                    250
                ],
                acelerador: 4
            },
            {
                recursos: [
                    5000,
                    5000,
                    2000,
                    500
                ],
                acelerador: 5
            },
            {
                recursos: [
                    10000,
                    10000,
                    4000,
                    1000
                ],
                acelerador: 10
            }
        ]
    },
    obras: {
        agendaCastelo: 4,
        agenda: 2,
        agendaVip: 1
    },
    gratis: {
        segundosBase: 300,
        filas: {
            build: {
                vip: 'nivel',
                fator: 1
            },
            tech: {
                vip: 'nivel',
                fator: 1
            },
            train: {
                vip: 'ativo',
                fator: 1
            }
        }
    },
    coleta: {
        porTropa: [
            .05,
            .04,
            .03,
            .02
        ],
        tetoBase: 1.5,
        tetoPorNivel: .6,
        logistica: .15,
        castelo: .03,
        minimoSeg: 15,
        inicio: [
            {
                ate: 2,
                maximo: 40
            },
            {
                ate: 4,
                maximo: 150
            }
        ],
        disputa: {
            saque: .5,
            protegeIniciante: true,
            protegeEscudo: false,
            vencedorColhe: true
        },
        ia: {
            parcela: .5,
            guardaPorCastelo: 20,
            perdaMaxima: .35,
            alcance: 12
        }
    },
    castelo: {
        requisitos: {
            2: {
                muralha: 1
            },
            3: {
                serraria: 2
            },
            4: {
                muralha: 3
            },
            5: {
                armazem: 4,
                quartel: 2
            },
            6: {
                muralha: 5
            },
            7: {
                academia: 5,
                fazenda: 6
            },
            8: {
                muralha: 7,
                hospital: 4
            },
            9: {
                tenda: 7,
                quartel: 6
            },
            10: {
                muralha: 9,
                armazem: 9
            },
            11: {
                academia: 9,
                embaixada: 7
            },
            12: {
                muralha: 11,
                arqueiros: 9
            },
            13: {
                estabulo: 10,
                fazenda: 11
            },
            14: {
                muralha: 13,
                pedreira: 11
            },
            15: {
                hospital: 12,
                armazem: 13
            },
            16: {
                muralha: 15,
                academia: 14
            },
            17: {
                mina: 16,
                tenda: 14
            },
            18: {
                muralha: 17,
                quartel: 15
            },
            19: {
                embaixada: 18,
                serraria: 16
            },
            20: {
                muralha: 19,
                academia: 17
            },
            21: {
                pedreira: 20,
                salao: 15
            },
            22: {
                muralha: 21,
                hospital: 18
            },
            23: {
                arqueiros: 19,
                armazem: 21
            },
            24: {
                muralha: 23,
                mina: 21
            },
            25: {
                academia: 22,
                estabulo: 20
            },
            26: {
                muralha: 25,
                tenda: 23
            },
            27: {
                praca: 20,
                fazenda: 25
            },
            28: {
                muralha: 27,
                oficina: 21
            },
            29: {
                embaixada: 24,
                pedreira: 26
            },
            30: {
                muralha: 29,
                academia: 26
            },
            31: {
                quartel: 28,
                mina: 26
            },
            32: {
                muralha: 31,
                armazem: 29
            },
            33: {
                hospital: 28,
                salao: 22
            },
            34: {
                muralha: 33,
                farol: 27
            },
            35: {
                academia: 31,
                serraria: 31
            },
            36: {
                muralha: 35,
                arqueiros: 30
            },
            37: {
                praca: 28,
                mina: 32
            },
            38: {
                muralha: 37,
                estabulo: 31
            },
            39: {
                embaixada: 32,
                tenda: 33
            },
            40: {
                muralha: 39,
                academia: 35,
                armazem: 36
            }
        }
    },
    vip: {
        ativacaoInicialDias: 30,
        niveis: [
            {
                n: 1,
                pontos: 0,
                gratisSeg: 300,
                producao: .02,
                diario: {
                    speed300: 1
                }
            },
            {
                n: 2,
                pontos: 500,
                gratisSeg: 360,
                producao: .03,
                diario: {
                    speed300: 1,
                    wood100: 1
                }
            },
            {
                n: 3,
                pontos: 1500,
                gratisSeg: 420,
                producao: .04,
                diario: {
                    speed300: 1,
                    wood100: 1,
                    food100: 1
                }
            },
            {
                n: 4,
                pontos: 3500,
                gratisSeg: 480,
                producao: .05,
                diario: {
                    speed300: 2,
                    wood100: 2,
                    food100: 2
                }
            },
            {
                n: 5,
                pontos: 7500,
                gratisSeg: 600,
                producao: .06,
                diario: {
                    speed300: 2,
                    wood500: 1,
                    food500: 1
                }
            },
            {
                n: 6,
                pontos: 13000,
                gratisSeg: 720,
                producao: .07,
                diario: {
                    speed300: 2,
                    wood500: 1,
                    food500: 1,
                    stone250: 1
                }
            },
            {
                n: 7,
                pontos: 21000,
                gratisSeg: 840,
                producao: .08,
                diario: {
                    speed300: 3,
                    wood500: 2,
                    food500: 2,
                    stone250: 1
                }
            },
            {
                n: 8,
                pontos: 32000,
                gratisSeg: 960,
                producao: .09,
                diario: {
                    speed300: 3,
                    wood500: 2,
                    food500: 2,
                    stone250: 1,
                    iron125: 1
                }
            },
            {
                n: 9,
                pontos: 46000,
                gratisSeg: 1080,
                producao: .1,
                diario: {
                    speed3600: 1,
                    wood500: 3,
                    food500: 3,
                    stone250: 2,
                    iron125: 1
                }
            },
            {
                n: 10,
                pontos: 65000,
                gratisSeg: 1200,
                producao: .12,
                diario: {
                    speed3600: 1,
                    speed300: 2,
                    wood2500: 1,
                    food2500: 1,
                    stone250: 2,
                    iron125: 2
                }
            }
        ],
        fontes: {
            presenca: {
                pontos: 10,
                ciclo: 'dia',
                nome: 'Presença do dia'
            },
            dia: {
                pontos: 10,
                horas: 12,
                ciclo: 'dia',
                nome: 'Dia completo'
            },
            semana: {
                pontos: 40,
                horas: 48,
                ciclo: 'semana',
                nome: 'Semana completa'
            },
            capitulo: {
                pontos: [
                    20,
                    30,
                    40,
                    50,
                    60
                ],
                ciclo: 'unica',
                nome: 'Capítulo da jornada'
            },
            cacada: {
                pontos: 10,
                ciclo: 'semana',
                nome: 'Semana de caça completa'
            },
            encontro: {
                pontos: [
                    20,
                    30
                ],
                ciclo: 'unica',
                nome: 'Primeira queda de um chefe'
            }
        },
        historico: 40
    },
    correio: {
        maximo: 60,
        avisoEscudoMs: 7200000
    },
    boasVindas: {
        wood500: 4,
        food500: 4,
        stone250: 2,
        iron125: 2,
        speed30: 5,
        speed300: 4,
        build900: 2,
        speed3600: 1,
        shield24: 1,
        recruit0: 2,
        xp20: 2,
        supplies: 1
    },
    protecao: {
        casteloMinimo: 8,
        agressaoMs: 86400000,
        treguaAtaqueMs: 3600000,
        treguaDefesaMs: 21600000,
        treguaDerrotaMs: [
            28800000,
            57600000,
            86400000
        ],
        perdaPesadaTropas: .3,
        perdaPesadaMinimo: 50,
        perdaPesadaSaque: .25,
        janelaDerrotasMs: 172800000,
        saqueDiferenca: {
            livre: 3,
            porNivel: .2,
            minimo: .2
        }
    },
    ia: {
        ritmo: [
            4,
            16,
            32
        ],
        parcelaSaque: .85,
        alcance: 16,
        diferencaCastelo: 2,
        espiaoValidoMs: 7200000,
        desprezoMs: 86400000,
        rancorMs: 86400000,
        saciadoMs: 259200000,
        ausenteMs: 86400000
    },
    marcha: {
        porCastelo: 40,
        porPraca: 220,
        porPraca2: 8
    },
    mundo: {
        turnoMs: 900000,
        recuperacao: [
            {
                ate: 86400000,
                passo: 900000
            },
            {
                ate: 604800000,
                passo: 3600000
            },
            {
                ate: 2592000000,
                passo: 10800000
            },
            {
                ate: 7776000000,
                passo: 43200000
            },
            {
                ate: 31536000000,
                passo: 172800000
            },
            {
                ate: Infinity,
                passo: 2592000000
            }
        ],
        capitalRecuperacaoMs: 604800000,
        avancoMaximoMs: 31536000000,
        estoque: [
            [
                1280,
                3200,
                8000,
                18000,
                36000
            ],
            [
                1280,
                3200,
                8000,
                18000,
                36000
            ],
            [
                1280,
                2560,
                4800,
                8400,
                14000
            ],
            [
                1280,
                2560,
                3840,
                5120,
                7500
            ]
        ],
        regeneracaoMs: 7200000
    },
    social: {
        influencia: {
            curtida: 1,
            capitulo: 5,
            conquista: 3,
            titulo: 2
        },
        chat: {
            max: 240,
            intervaloMs: 1200,
            porMinuto: 15,
            repetidaMs: 60000,
            historico: 200,
            pagina: 60,
            citacao: 90
        },
        amizades: 50,
        pedidos: 30,
        bloqueios: 100,
        denuncia: {
            texto: 140,
            abertas: 20
        },
        foto: {
            lado: 256,
            bytes: 40960
        },
        presencaMs: {
            online: 90000,
            hoje: 86400000
        }
    }
});
const VIP = RULES.vip;
const MAX_LEVEL = 40;
const ECONOMY = Object.freeze({
    revision: 2,
    fortHours: 72,
    aidCooldownHours: 6,
    advancedCostGrowth: .014,
    advancedProductionGrowth: .08,
    researchEconomyEarly: .10,
    researchEconomyLate: .035,
    refundRate: .80,
    armyBase: 120,
    armyCastleLinear: 60,
    armyCastleSquare: 10,
    armySchool: 30,
    armyAssembly: 100
});
const LORD_MAX = 100;
const TALENT_MAX = 20;
const names = [
    'Castelo',
    'Serraria',
    'Quartel',
    'Hospital',
    'Armazém',
    'Fazenda',
    'Pedreira',
    'Mina de ferro',
    'Academia',
    'Campo de arqueiros',
    'Estábulo',
    'Oficina de cerco',
    'Muro',
    'Farol',
    'Embaixada',
    'Praça de reunião'
];
const goods = [
    'Madeira',
    'Comida',
    'Pedra',
    'Ferro'
], units = [
    'Infantaria',
    'Arqueiros',
    'Cavalaria',
    'Cerco'
], schools = [
    2,
    9,
    10,
    11
], research = [
    'Logística',
    'Economia',
    'Táticas militares',
    'Arquitetura',
    'Instrução',
    'Medicina',
    'Erudição',
    'Estradas militares',
    'Cofres',
    'Engenharia de armadilhas',
    'Maestria de infantaria',
    'Maestria de arqueiros',
    'Maestria de cavalaria',
    'Maestria de cerco',
    'Medicina de campanha',
    'Logística imperial'
];
const costs = [
    [
        300,
        0,
        150,
        0,
        30,
        1
    ],
    [
        0,
        80,
        40,
        0,
        8,
        1
    ],
    [
        100,
        50,
        40,
        0,
        15,
        1
    ],
    [
        100,
        0,
        50,
        0,
        15,
        1
    ],
    [
        90,
        0,
        45,
        0,
        16,
        1
    ],
    [
        55,
        0,
        10,
        0,
        9,
        1
    ],
    [
        80,
        70,
        0,
        0,
        12,
        1
    ],
    [
        120,
        90,
        40,
        0,
        14,
        2
    ],
    [
        150,
        0,
        75,
        0,
        25,
        2
    ],
    [
        130,
        60,
        50,
        0,
        18,
        2
    ],
    [
        150,
        120,
        60,
        20,
        22,
        3
    ],
    [
        200,
        100,
        140,
        50,
        28,
        4
    ],
    [
        150,
        0,
        110,
        0,
        26,
        2
    ],
    [
        80,
        0,
        70,
        0,
        15,
        1
    ],
    [
        120,
        60,
        40,
        0,
        16,
        2
    ],
    [
        95,
        90,
        55,
        0,
        15,
        2
    ]
];
const needs = [
    [],
    [
        [
            1,
            1
        ]
    ],
    [
        [
            2,
            2
        ],
        [
            3,
            1
        ]
    ],
    [
        [
            8,
            2
        ],
        [
            4,
            2
        ]
    ],
    [
        [
            12,
            3
        ],
        [
            10,
            2
        ]
    ]
];
const stats = RULES.combate.atributos;
const mapaDesloca = 128, legacyOffset = [
    160 + mapaDesloca,
    192 + mapaDesloca
], mapRevision = 3, size = 768, seed = 619;
const legacyPoint = (p)=>[
        p[0] + legacyOffset[0],
        p[1] + legacyOffset[1]
    ];
const home = legacyPoint([
    60,
    60
]), first = legacyPoint([
    63,
    60
]), starterWood = legacyPoint([
    61,
    59
]);
const capital = [
    size / 2,
    size / 2
];
const imperialWidth = 1600, imperialBaseOffset = 240, imperialHeight = imperialWidth * 2 / 3;
const imperialBounds = {
    left: -1120,
    right: 1120,
    top: -1200,
    bottom: 560
};
const imperialShield = {
    rx: 970,
    ry: 660,
    cy: -270
};
const worldZoomMin = .0022, worldZoomMax = 4.5;
const sum = (a)=>a.reduce((x, y)=>x + y, 0), zero = ()=>[
        0,
        0,
        0,
        0
    ], same = (a, b)=>Array.isArray(a) && Array.isArray(b) && a.length === 2 && b.length === 2 ? a[0] === b[0] && a[1] === b[1] : String(a) == String(b);
function hash(x, y, s = seed) {
    let n = Math.imul(x + 731, 374761393) ^ Math.imul(y + s, 668265263);
    n = Math.imul(n ^ n >>> 13, 1274126177);
    return (n ^ n >>> 16) >>> 0;
}
function terrainHash(x, y) {
    return hash(x - legacyOffset[0], y - legacyOffset[1]);
}
function capitalDistrict(p) {
    const [u, v] = project([
        p[0] - capital[0],
        p[1] - capital[1]
    ]);
    return u >= imperialBounds.left && u <= imperialBounds.right && v >= imperialBounds.top && v <= imperialBounds.bottom;
}
function inRealm(p) {
    return Array.isArray(p) && p.length === 2 && p.every((n)=>Number.isInteger(n) && n >= 0 && n < size);
}
function tile([x, y]) {
    if (!inRealm([
        x,
        y
    ])) return {
        name: "Fronteira do reino",
        k: 9,
        l: 0
    };
    if (capitalDistrict([
        x,
        y
    ])) return {
        name: same([
            x,
            y
        ], capital) ? "Capital Imperial" : "Campo protetor imperial",
        k: 6,
        l: 5
    };
    let h = terrainHash(x, y), k = h % 31, l = 1 + h % 5;
    let bot = seats.findIndex((a)=>a[0] === x && a[1] === y);
    if (bot >= 0) return {
        name: bot === 0 && peerName ? peerName : rivals[bot] + ' · IA',
        k: 8,
        l: 1
    };
    if (same([
        x,
        y
    ], home)) return {
        name: 'Valedouro',
        k: -1,
        l: 1
    };
    if (same([
        x,
        y
    ], first)) return {
        name: 'Acampamento',
        k: 4,
        l: 1
    };
    if (same([
        x,
        y
    ], starterWood)) k = 0;
    const marco = marcoEm(x, y);
    if (marco) return {
        name: marco.nome,
        k: 7,
        l: 1,
        marco
    };
    if (k < 6 && marcoEm(x + 2, y + 2)?.sede) k = 30;
    return {
        name: [
            'Floresta',
            'Plantação de trigo',
            'Pedreira',
            'Mina de ferro',
            'Acampamento',
            'Fortaleza'
        ][k] || 'Terreno livre',
        k: k < 6 ? k : 7,
        l
    };
}
function project([x, y]) {
    return [
        (x - y) * 80,
        (x + y) * 40
    ];
}
function inverse(x, y) {
    return [
        Math.round(x / 160 + y / 80),
        Math.round(y / 80 - x / 160)
    ];
}
const quests = [
    'Construa a serraria',
    'Recolha a madeira',
    'Evolua o castelo para o nível 2',
    'Treine 10 soldados de infantaria',
    'Vença o acampamento próximo',
    'Aguarde o retorno',
    'Construa o hospital',
    'Cure os feridos',
    'Envie outra expedição'
];
const rivals = [
    'Alda',
    'Rui',
    'Iara',
    'Dinis',
    'Maura',
    'Raul',
    'Cora',
    'Enzo',
    'Nara',
    'Gil',
    'Elisa',
    'Bento'
];
const seats = [
    [
        56,
        61
    ],
    [
        62,
        56
    ],
    [
        59,
        66
    ],
    [
        66,
        62
    ],
    [
        53,
        53
    ],
    [
        71,
        55
    ],
    [
        72,
        71
    ],
    [
        51,
        68
    ],
    [
        44,
        75
    ],
    [
        79,
        48
    ],
    [
        40,
        40
    ],
    [
        81,
        81
    ]
].map(legacyPoint);
const profiles = [
    'Agricultor',
    'Defensivo',
    'Expansionista',
    'Oportunista'
];
const UNLOCKS = [
    {
        nivel: 1,
        funcao: 'Sede do reino; libera estruturas e territórios.'
    },
    {
        nivel: 1,
        funcao: 'Produz madeira.'
    },
    {
        nivel: 2,
        funcao: 'Treina a infantaria.'
    },
    {
        nivel: 2,
        funcao: 'Trata as tropas feridas.'
    },
    {
        nivel: 1,
        funcao: 'Aumenta a capacidade de recursos.'
    },
    {
        nivel: 1,
        funcao: 'Produz comida.'
    },
    {
        nivel: 1,
        funcao: 'Produz pedra.'
    },
    {
        nivel: 3,
        funcao: 'Produz ferro.'
    },
    {
        nivel: 3,
        funcao: 'Libera pesquisas do reino.'
    },
    {
        nivel: 3,
        funcao: 'Treina arqueiros.'
    },
    {
        nivel: 4,
        funcao: 'Treina a cavalaria.'
    },
    {
        nivel: 6,
        funcao: 'Constrói armas de cerco.'
    },
    {
        nivel: 1,
        funcao: 'Defende o castelo contra invasões.'
    },
    {
        nivel: 1,
        funcao: 'Vigia e avisa sobre ataques inimigos.'
    },
    {
        nivel: 8,
        funcao: 'Sede das relações com a aliança.'
    },
    {
        nivel: 10,
        funcao: 'Reduz o tempo de reunião das tropas.'
    }
];
function castleLock(s, i) {
    return !s.levels[i] && !s.demolitionPeaks?.[i] && !s.jobs.some((j)=>j.kind === 'build' && j.i === i) && s.levels[0] < UNLOCKS[i].nivel ? UNLOCKS[i].nivel : 0;
}
costs.forEach((c, i)=>{
    c[5] = UNLOCKS[i].nivel;
});
const FREE_SECONDS = RULES.gratis.segundosBase;
function freeState(s, j) {
    const r = j && RULES.gratis.filas[j.kind], limite = Math.round(vipGratis(s) * (r ? r.fator : 1)) * 1000;
    const elegivel = !!r && j.start <= s.t && j.end > s.t && (r.vip !== 'ativo' || vipAtivo(s));
    return {
        elegivel,
        limite,
        faltam: elegivel ? Math.max(0, j.end - s.t - limite) : null
    };
}
function freeMotivo(s, j) {
    const r = j && RULES.gratis.filas[j.kind], e = freeState(s, j), min = (n)=>{
        const m = Math.floor(n / 60000), g = Math.ceil(n % 60000 / 1000);
        return m ? m + ' min' + (g ? ' ' + g + ' s' : '') : g + ' s';
    };
    if (!r) return 'Esta fila não tem conclusão grátis.';
    if (r.vip === 'ativo' && !vipAtivo(s)) return 'Com o VIP ativo, este treino termina de graça quando faltarem ' + min(e.limite) + '.';
    if (!e.elegivel) return '';
    const base = r.vip === 'ativo' ? 'benefício do VIP ativo' : vipNivel(s) ? 'seu nível VIP' : 'regra do reino';
    return e.faltam ? 'Grátis em ' + min(e.faltam) + ': vale quando faltarem ' + min(e.limite) + ' (' + base + ').' : 'Pronto para concluir de graça (' + base + ').';
}
function freeFinish(s, j) {
    return freeState(s, j).faltam === 0;
}
const GOALS = [
    {
        nome: 'Castelo',
        texto: 'Nível do castelo',
        passos: [
            2,
            3,
            5,
            7,
            10,
            13,
            16,
            20,
            25,
            30,
            35,
            40
        ],
        valor: (s)=>s.levels[0]
    },
    {
        nome: 'Cidade',
        texto: 'Soma dos níveis das construções',
        passos: [
            8,
            15,
            25,
            40,
            60,
            90,
            130,
            180,
            250,
            340,
            450,
            560
        ],
        valor: (s)=>s.levels.reduce((a, b)=>a + b, 0)
    },
    {
        nome: 'Exército',
        texto: 'Soldados disponíveis',
        passos: [
            30,
            100,
            250,
            500,
            1000,
            2000,
            3500,
            5500,
            8000,
            12000
        ],
        valor: (s)=>s.army.reduce((a, b)=>a + b, 0)
    },
    {
        nome: 'Saber',
        texto: 'Níveis de pesquisa',
        passos: [
            1,
            3,
            6,
            10,
            15,
            21,
            28,
            36
        ],
        valor: (s)=>s.tech.reduce((a, b)=>a + b, 0)
    }
];
function goalState(s, i) {
    const g = GOALS[i], n = s.goals?.[i] || 0, alvo = g.passos[n], valor = g.valor(s), base = 300 * (n + 1) * (n + 1);
    return {
        n,
        alvo,
        valor,
        pronta: alvo !== undefined && valor >= alvo,
        recursos: [
            base,
            base,
            Math.floor(base / 2),
            Math.floor(base / 4)
        ],
        item: n < 4 ? 'speed300' : 'speed3600',
        qtd: n < 4 ? 2 : 1 + Math.floor((n - 4) / 3)
    };
}
const STUDY = {
    build: [
        3,
        .03
    ],
    train: [
        4,
        .04
    ],
    heal: [
        5,
        .05
    ],
    tech: [
        6,
        .03
    ],
    march: [
        7,
        .02
    ]
};
const RESEARCH_NEEDS = {
    3: [
        [
            1,
            1
        ]
    ],
    4: [
        [
            2,
            1
        ]
    ],
    5: [
        [
            4,
            1
        ]
    ],
    6: [
        [
            3,
            2
        ]
    ],
    7: [
        [
            0,
            1
        ]
    ],
    8: [
        [
            1,
            3
        ]
    ],
    9: [
        [
            2,
            3
        ]
    ],
    10: [
        [
            2,
            10
        ]
    ],
    11: [
        [
            2,
            10
        ]
    ],
    12: [
        [
            2,
            10
        ]
    ],
    13: [
        [
            2,
            15
        ]
    ],
    14: [
        [
            5,
            5
        ]
    ],
    15: [
        [
            7,
            3
        ]
    ]
};
const RESEARCH_BRANCHES = [
    [
        'Economia',
        [
            1,
            3,
            6,
            8
        ]
    ],
    [
        'Logística',
        [
            0,
            7
        ]
    ],
    [
        'Militar',
        [
            2,
            4,
            5,
            9
        ]
    ],
    [
        'Maestria',
        [
            10,
            11,
            12,
            13,
            14,
            15
        ]
    ]
];
function researchMissing(s, i) {
    return (RESEARCH_NEEDS[i] || []).filter(([k, n])=>(s.tech[k] || 0) < n);
}
function studyFactor(s, kind) {
    const e = STUDY[kind];
    return e ? 1 - (s.tech?.[e[0]] || 0) * e[1] : 1;
}
const PROVINCIAS = [
    {
        nome: 'Domínio Imperial',
        lema: 'Aqui se decide quem usa a coroa.',
        terra: 'colinas claras e estradas largas em volta da capital',
        cor: '#d9b45b',
        tinta: '214,186,120',
        relevo: 0,
        mata: 0
    },
    {
        nome: 'Valedouro',
        lema: 'O vale onde tudo recomeçou.',
        terra: 'vales férteis às portas da capital',
        cor: '#e0c068',
        tinta: '196,190,96',
        relevo: 0,
        mata: 0
    },
    {
        nome: 'Terras de Ferro',
        lema: 'Quem tem a mina escolhe a guerra.',
        terra: 'serras de minério e forjas antigas',
        cor: '#8fa3b8',
        tinta: '124,132,140',
        relevo: .09,
        mata: -.05
    },
    {
        nome: 'Montanhas de Cinzabruma',
        lema: 'A neblina guarda o que o fogo deixou.',
        terra: 'picos escuros cobertos de cinza e bruma',
        cor: '#a79fb6',
        tinta: '112,110,124',
        relevo: .17,
        mata: -.08
    },
    {
        nome: 'Fronteira Rubra',
        lema: 'A terra bebeu guerra demais para ser verde.',
        terra: 'terra avermelhada, torres de vigia e ruínas',
        cor: '#cf6b4f',
        tinta: '186,104,66',
        relevo: .03,
        mata: -.14
    },
    {
        nome: 'Planícies de Arvendal',
        lema: 'O trigo não acaba onde a vista alcança.',
        terra: 'planícies abertas e moinhos',
        cor: '#e3c25a',
        tinta: '214,190,92',
        relevo: -.17,
        mata: -.02
    },
    {
        nome: 'Vale dos Reis',
        lema: 'Os antigos ainda olham para quem passa.',
        terra: 'colinas suaves com estátuas dos primeiros reis',
        cor: '#c9a6d8',
        tinta: '158,164,112',
        relevo: -.03,
        mata: .02
    },
    {
        nome: 'Floresta de Eldra',
        lema: 'Entre com respeito ou não saia.',
        terra: 'mata fechada, lagos e pedras antigas',
        cor: '#6fbf73',
        tinta: '62,110,62',
        relevo: -.10,
        mata: .17
    },
    {
        nome: 'Campos de Aurelion',
        lema: 'Primeiro o sol, depois os homens.',
        terra: 'campos dourados e santuários do sol',
        cor: '#f0cf6a',
        tinta: '226,198,104',
        relevo: -.13,
        mata: -.06
    },
    {
        nome: 'Terras de Corvália',
        lema: 'Onde há corvos, houve batalha.',
        terra: 'charnecas, brejos e torres abandonadas',
        cor: '#7d9aa6',
        tinta: '96,116,104',
        relevo: .01,
        mata: .09
    }
];
const PROVINCIA_RAIO = 104, PROVINCIA_PORTA = [
    45,
    2,
    40,
    35
], PROVINCIA_ENTORTA = 26;
const PROVINCIA_DIVISAS = [
    [
        -0.92397,
        0.38246
    ],
    [
        -0.92397,
        -0.38246
    ],
    [
        -0.59102,
        -0.80666
    ],
    [
        0.18024,
        -0.98362
    ],
    [
        0.72116,
        -0.69277
    ],
    [
        0.99718,
        -0.07505
    ],
    [
        0.76324,
        0.64612
    ],
    [
        0.24778,
        0.96882
    ],
    [
        -0.5685,
        0.82268
    ]
];
function provinciaRuido(x, y, passo, sal) {
    const a = x / passo, b = y / passo, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, t = u * u * (3 - 2 * u), r = v * v * (3 - 2 * v), h = (m, n)=>hash(m, n, sal) / 4294967295 * 2 - 1;
    return (h(i, j) * (1 - t) + h(i + 1, j) * t) * (1 - r) + (h(i, j + 1) * (1 - t) + h(i + 1, j + 1) * t) * r;
}
function provinciaCrua(x, y) {
    const dx = x - capital[0], dy = y - capital[1], r2 = dx * dx + dy * dy;
    const k = Math.min(1, r2 / 6400), e = PROVINCIA_ENTORTA * k;
    const u = dx + e * (provinciaRuido(x, y, 84, 3301) * .72 + provinciaRuido(x, y, 27, 3307) * .28), v = dy + e * (provinciaRuido(x, y, 84, 3313) * .72 + provinciaRuido(x, y, 27, 3319) * .28);
    const d2 = u * u + v * v, n = PROVINCIA_DIVISAS.length;
    let setor = 0;
    for(let i = 0; i < n; i++){
        const a = PROVINCIA_DIVISAS[i], b = PROVINCIA_DIVISAS[(i + 1) % n];
        if (a[0] * v - a[1] * u >= 0 && u * b[1] - v * b[0] > 0) {
            setor = i;
            break;
        }
    }
    if (d2 < PROVINCIA_RAIO * PROVINCIA_RAIO) {
        if (capitalDistrict([
            x,
            y
        ])) return 0;
        const a = (dx + PROVINCIA_PORTA[0] + provinciaRuido(x, y, 13, 3323) * 3) / PROVINCIA_PORTA[2], b = (dy - PROVINCIA_PORTA[1] + provinciaRuido(x, y, 13, 3331) * 3) / PROVINCIA_PORTA[3];
        return a * a + b * b < 1 || setor === 0 && r2 > 3000 ? 1 : 0;
    }
    return setor + 1;
}
let provinciaMemo = null;
function provinciaDe(p) {
    if (!inRealm(p)) return 0;
    provinciaMemo ??= new Uint8Array(size * size);
    const i = p[0] * size + p[1], m = provinciaMemo[i];
    if (m) return m - 1;
    const v = provinciaCrua(p[0], p[1]);
    provinciaMemo[i] = v + 1;
    return v;
}
const provinciaNome = (p)=>PROVINCIAS[provinciaDe(p)].nome;
const MARCOS_NOMES = [
    [
        '',
        'Arco dos Juramentos',
        'Pátio das Legiões',
        'Obelisco da Coroa'
    ],
    [
        'Moinho Dourado',
        'Capela de Santa Alva',
        'Encruzilhada do Viajante',
        'Torre do Vale'
    ],
    [
        'Grande Forja',
        'Mina Funda',
        'Passo do Martelo',
        'Torre do Minério'
    ],
    [
        'Farol das Cinzas',
        'Garganta Negra',
        'Eremitério da Bruma',
        'Arco Partido'
    ],
    [
        'Muralha Rubra',
        'Campo dos Caídos',
        'Posto do Sangue',
        'Portão Vermelho'
    ],
    [
        'Moinho dos Ventos',
        'Celeiro Grande',
        'Poço do Meio-Dia',
        'Arco da Colheita'
    ],
    [
        'Os Três Reis',
        'Tumba de Aldemar',
        'Escadaria dos Reis',
        'Obelisco Partido'
    ],
    [
        'Carvalho de Eldra',
        'Círculo de Pedras',
        'Clareira da Lua',
        'Torre Coberta'
    ],
    [
        'Santuário do Sol',
        'Relógio de Pedra',
        'Jardim de Aurelion',
        'Arco da Aurora'
    ],
    [
        'Torre dos Corvos',
        'Charneca Funda',
        'Ruínas de Corvália',
        'Obelisco das Penas'
    ]
];
const MARCOS_LUGARES = [
    [
        0,
        1,
        298,
        335
    ],
    [
        0,
        2,
        302,
        422
    ],
    [
        0,
        3,
        353,
        486
    ],
    [
        1,
        0,
        322,
        388
    ],
    [
        1,
        1,
        14,
        403
    ],
    [
        1,
        2,
        151,
        468
    ],
    [
        1,
        3,
        16,
        260
    ],
    [
        2,
        0,
        132,
        182
    ],
    [
        2,
        1,
        15,
        42
    ],
    [
        2,
        2,
        232,
        298
    ],
    [
        2,
        3,
        20,
        208
    ],
    [
        3,
        0,
        309,
        123
    ],
    [
        3,
        1,
        141,
        15
    ],
    [
        3,
        2,
        325,
        277
    ],
    [
        3,
        3,
        421,
        21
    ],
    [
        4,
        0,
        534,
        127
    ],
    [
        4,
        1,
        425,
        245
    ],
    [
        4,
        2,
        652,
        31
    ],
    [
        4,
        3,
        490,
        19
    ],
    [
        5,
        0,
        645,
        250
    ],
    [
        5,
        1,
        487,
        324
    ],
    [
        5,
        2,
        718,
        95
    ],
    [
        5,
        3,
        745,
        337
    ],
    [
        6,
        0,
        651,
        484
    ],
    [
        6,
        1,
        507,
        442
    ],
    [
        6,
        2,
        710,
        626
    ],
    [
        6,
        3,
        742,
        379
    ],
    [
        7,
        0,
        565,
        643
    ],
    [
        7,
        1,
        429,
        517
    ],
    [
        7,
        2,
        686,
        738
    ],
    [
        7,
        3,
        515,
        748
    ],
    [
        8,
        0,
        323,
        654
    ],
    [
        8,
        1,
        156,
        740
    ],
    [
        8,
        2,
        454,
        735
    ],
    [
        8,
        3,
        351,
        516
    ],
    [
        9,
        0,
        138,
        598
    ],
    [
        9,
        1,
        14,
        727
    ],
    [
        9,
        2,
        223,
        474
    ],
    [
        9,
        3,
        16,
        585
    ]
];
const PROVINCIA_SEDES = [
    [
        384,
        384
    ],
    [
        322,
        388
    ],
    [
        132,
        182
    ],
    [
        309,
        123
    ],
    [
        534,
        127
    ],
    [
        645,
        250
    ],
    [
        651,
        484
    ],
    [
        565,
        643
    ],
    [
        323,
        654
    ],
    [
        138,
        598
    ]
];
const MARCOS = MARCOS_LUGARES.map(([i, k, u, v])=>({
        nome: MARCOS_NOMES[i][k],
        p: [
            u,
            v
        ],
        provincia: i,
        sede: k === 0,
        arte: k === 0 ? 'marco_' + i : 'paragem_' + marcoTipo(MARCOS_NOMES[i][k])
    }));
function marcoTipo(n) {
    return /Torre|Posto|Farol/.test(n) ? 'torre' : /Arco|Portão|Passo|Garganta/.test(n) ? 'arco' : /Obelisco|Relógio|Poço|Encruzilhada/.test(n) ? 'obelisco' : /Círculo|Clareira|Jardim|Charneca|Campo/.test(n) ? 'pedras' : 'ruina';
}
let marcoIndice = null;
function marcoEm(x, y) {
    marcoIndice ??= new Map(MARCOS.map((m)=>[
            m.p[0] * size + m.p[1],
            m
        ]));
    return marcoIndice.get(x * size + y) || null;
}
const ECO_REF = '2026-12-23';
const TENDA = 16, BASE_SLOTS = 17;
const UNIT_UNLOCKS = {
    5: [
        1,
        4,
        7,
        12,
        14,
        16,
        18,
        20,
        22,
        24
    ],
    1: [
        1,
        4,
        7,
        12,
        14,
        16,
        18,
        20,
        22,
        24
    ],
    6: [
        10,
        14,
        18,
        21,
        24
    ],
    7: [
        15,
        18,
        21,
        24,
        27
    ],
    3: [
        2,
        6,
        9,
        12,
        15,
        17,
        19,
        21,
        23,
        25
    ],
    16: [
        1,
        3,
        6,
        9,
        12,
        14,
        16,
        18,
        20,
        22
    ]
};
const PLURAL = {
    1: 'Serraria',
    3: 'Hospital',
    5: 'Fazenda',
    6: 'Pedreira',
    7: 'Mina de ferro',
    16: 'Tenda militar'
};
const slotType = names.map((_, i)=>i), slotUnit = names.map(()=>1);
function addSlot(t, unit, label) {
    slotType.push(t);
    slotUnit.push(unit);
    names.push(label);
    const o = t < 16 ? t : 2;
    costs.push(costs[o].slice());
    UNLOCKS.push({
        nivel: UNIT_UNLOCKS[t][unit - 1],
        funcao: t === TENDA ? 'Aumenta o volume e a velocidade de treinamento.' : UNLOCKS[t].funcao
    });
}
addSlot(TENDA, 1, 'Tenda militar');
for (const t of [
    5,
    1,
    6,
    7,
    3,
    16
])for(let u = 2; u <= UNIT_UNLOCKS[t].length; u++)addSlot(t, u, PLURAL[t] + ' ' + u);
UNLOCKS[6].nivel = 10;
UNLOCKS[7].nivel = 15;
UNLOCKS[3].nivel = 2;
function addType(nome, nivel, funcao) {
    const i = names.length;
    slotType.push(i);
    slotUnit.push(1);
    names.push(nome);
    costs.push([
        0,
        0,
        0,
        0,
        30,
        nivel
    ]);
    UNLOCKS.push({
        nivel,
        funcao
    });
    return i;
}
const MERCADO = addType('Mercado', 5, 'Troca recursos e os envia a aliados.');
const SALAO = addType('Salão de Guerra', 8, 'Organiza ataques conjuntos da aliança.');
const FERRARIA = addType('Ferraria', 4, 'Forja e aprimora equipamentos.');
const TAVERNA = addType('Taverna', 3, 'Oferece contratos diários.');
const POCO = addType('Poço dos Desejos', 7, 'Concede desejos e oferendas.');
const CIVIC_TYPES = [
    MERCADO,
    SALAO,
    FERRARIA,
    TAVERNA,
    POCO
];
costs.forEach((c, i)=>{
    c[5] = UNLOCKS[i].nivel;
});
const typeOf = (i)=>slotType[i] ?? i;
const slotsOf = (t)=>slotType.reduce((a, x, i)=>(x === t && a.push(i), a), []);
const bestLevel = (s, t)=>slotsOf(t).reduce((m, i)=>Math.max(m, s.levels[i] || 0), 0);
const unitCount = (s, t)=>slotsOf(t).filter((i)=>s.levels[i] > 0).length;
const unitLimit = (s, t)=>UNIT_UNLOCKS[t] ? UNIT_UNLOCKS[t].filter((l)=>l <= s.levels[0]).length : 1;
function listedSlots(s) {
    const seen = new Set();
    return names.map((_, i)=>i).filter((i)=>{
        if (s.levels[i] > 0 || s.jobs.some((j)=>j.kind === 'build' && j.i === i)) return true;
        if (seen.has(typeOf(i))) return false;
        seen.add(typeOf(i));
        return true;
    });
}
const PHASES = [
    {
        id: 'fundacao',
        nome: 'Fundação',
        de: 1,
        ate: 8,
        foco: 'Recursos, primeiras tropas e muralha.'
    },
    {
        id: 'expansao',
        nome: 'Expansão',
        de: 9,
        ate: 16,
        foco: 'Novas produções, pesquisas e marchas.'
    },
    {
        id: 'consolidacao',
        nome: 'Consolidação',
        de: 17,
        ate: 25,
        foco: 'Exército maior e defesa.'
    },
    {
        id: 'dominio',
        nome: 'Domínio',
        de: 26,
        ate: 30,
        foco: 'Tropas avançadas e disputa do reino.'
    },
    {
        id: 'legado',
        nome: 'Legado',
        de: 31,
        ate: 40,
        foco: 'Aperfeiçoamento imperial.'
    }
];
const phaseOf = (l)=>PHASES.find((p)=>l <= p.ate) || PHASES[PHASES.length - 1];
const CATEGORIES = {
    economia: 'Economia',
    militar: 'Militar',
    defesa: 'Defesa',
    reino: 'Reino'
};
const BUILDING_META = [
    [
        'castle',
        'reino'
    ],
    [
        'sawmill',
        'economia'
    ],
    [
        'barracks',
        'militar'
    ],
    [
        'hospital',
        'militar'
    ],
    [
        'depot',
        'economia'
    ],
    [
        'farm',
        'economia'
    ],
    [
        'quarry',
        'economia'
    ],
    [
        'mine',
        'economia'
    ],
    [
        'college',
        'reino'
    ],
    [
        'range',
        'militar'
    ],
    [
        'stable',
        'militar'
    ],
    [
        'siege',
        'militar'
    ],
    [
        'wall',
        'defesa'
    ],
    [
        'beacon',
        'defesa'
    ],
    [
        'embassy',
        'reino'
    ],
    [
        'drill',
        'militar'
    ],
    [
        'tent',
        'militar'
    ]
].map(([id, categoria])=>({
        id,
        categoria
    }));
Object.assign(BUILDING_META, {
    [MERCADO]: {
        id: 'market',
        categoria: 'economia'
    },
    [SALAO]: {
        id: 'warhall',
        categoria: 'militar'
    },
    [FERRARIA]: {
        id: 'forge',
        categoria: 'militar'
    },
    [TAVERNA]: {
        id: 'tavern',
        categoria: 'reino'
    },
    [POCO]: {
        id: 'well',
        categoria: 'economia'
    }
});
function series(src, from = 1, ratio = 1.3, teto = MAX_LEVEL, acima = ratio) {
    const known = new Map();
    if (Array.isArray(src)) src.forEach((v, i)=>v && known.set(i + 1, v));
    else for(const k in src)known.set(+k, src[k]);
    const keys = [
        ...known.keys()
    ].sort((a, b)=>a - b), v = [
        0
    ], ok = [
        false
    ];
    for(let l = 1; l <= MAX_LEVEL; l++){
        let n = 0;
        if (known.has(l)) n = known.get(l);
        else if (l >= from) {
            const lo = keys.filter((k)=>k < l).pop(), hi = keys.find((k)=>k > l);
            if (lo && hi) n = known.get(lo) * (known.get(hi) / known.get(lo)) ** ((l - lo) / (hi - lo));
            else if (lo && l > teto) {
                n = v[l - 1] * acima;
            } else if (lo) {
                const prev = keys[keys.indexOf(lo) - 1];
                const g = prev ? Math.min(ratio, Math.max(1.05, (known.get(lo) / known.get(prev)) ** (1 / (lo - prev)))) : ratio;
                n = known.get(lo) * g ** (l - lo);
            } else if (hi) n = known.get(hi) / 1.45 ** (hi - l);
        }
        v.push(Math.max(v[l - 1], Math.round(n)));
        ok.push(known.has(l));
    }
    return {
        v,
        ok
    };
}
const half = (o, f)=>Array.isArray(o) ? o.map((v)=>Math.round(v * f)) : Object.fromEntries(Object.entries(o).map(([k, v])=>[
            k,
            Math.round(v * f)
        ]));
const FARM_RATE = [
    120,
    240,
    366,
    498,
    636,
    780,
    930,
    1086,
    1248,
    1416,
    1590,
    1770,
    1956,
    2148,
    2346,
    2550,
    2760,
    2976,
    3198,
    3426,
    3660,
    3900,
    4146,
    4398,
    4656,
    4920,
    5190,
    5466,
    5748,
    6036
];
const IRON_RATE = [
    20,
    40,
    61,
    83,
    106,
    130,
    155,
    181,
    208,
    236,
    265,
    295,
    326,
    358,
    391,
    425,
    460,
    496,
    533,
    571,
    610,
    650,
    691,
    733,
    776
];
const FARM_POWER = [
    1,
    2,
    3,
    4,
    5,
    6,
    8,
    12,
    17,
    24,
    31,
    40,
    51,
    64,
    80,
    100,
    125,
    154,
    191,
    235,
    285,
    356
];
const IRON_POWER = [
    1,
    3,
    8,
    15,
    29,
    53,
    89,
    137,
    195,
    262,
    342,
    439,
    558,
    704,
    881,
    1098,
    1364,
    1688,
    2084,
    2568,
    3117,
    3740,
    4446,
    5246,
    6154
];
const FARM_WOOD = [
    0,
    140,
    196,
    294,
    470,
    846,
    1608,
    3217,
    6435,
    12870,
    25740,
    51480,
    97813,
    176063,
    329934,
    369733,
    517626
];
const FARM_TIME = [
    2,
    150,
    320,
    380,
    480,
    620,
    993,
    1594,
    1935,
    2635,
    3161,
    3574,
    4467,
    5974,
    7258,
    9073,
    10882
];
const BK = {
    w: [
        589,
        825,
        1124,
        1733,
        2770,
        4991,
        9483,
        19000,
        37933,
        75866,
        152000,
        303464,
        577000,
        1040000,
        1560000,
        2180000,
        3050000,
        3970000,
        5156653,
        6700000,
        8710000
    ],
    f: [
        0,
        471,
        660,
        990,
        1580,
        2852,
        5419,
        10800,
        21676,
        43352,
        86700,
        173408,
        329000,
        593000,
        890000,
        1250000,
        1740000,
        2270000,
        2946659,
        3830000,
        4980000
    ],
    p: {
        11: 14500,
        12: 28901,
        14: 98842,
        15: 148264,
        16: 207569,
        17: 290597,
        19: 491109,
        20: 638000,
        21: 830000
    },
    m: {
        16: 51892,
        17: 72649,
        18: 94400,
        19: 122777,
        20: 160000,
        21: 207000
    },
    t: [
        99,
        299,
        710,
        1349,
        3406,
        8009,
        15769,
        21453,
        26494,
        30893,
        37967,
        48194,
        0,
        71796,
        87613,
        108525,
        135657
    ]
};
const WALL_W = {
    2: 2016,
    3: 2822,
    4: 4233,
    5: 6773,
    6: 12192,
    7: 23166,
    8: 46332,
    9: 92665,
    10: 185330,
    11: 370660,
    12: 741320,
    13: 1410000,
    14: 2540000,
    15: 3802973,
    16: 5324162,
    17: 7453827,
    18: 9689975,
    19: 12596968,
    20: 16376058,
    29: 174000000
};
const WT = [
    0,
    423,
    592,
    889,
    1422,
    2561,
    4866,
    9733,
    19466,
    38932,
    77864,
    156000,
    296000,
    547444,
    798888,
    1182354,
    1565821
];
const COK = {
    castle: {
        w: {
            2: 2800,
            3: 3900,
            4: 5800,
            5: 9400,
            6: 16900,
            7: 32000,
            8: 64000,
            9: 128000,
            10: 257000,
            16: 5400000,
            17: 7600000,
            21: 21800000,
            30: 231000000
        },
        f: 'w',
        p: {
            11: 24000,
            16: 519000,
            17: 726000,
            21: 2070000,
            30: 22000000
        },
        m: {
            16: 32000,
            17: 45000,
            21: 129000,
            30: 1380000
        },
        t: {
            2: 280,
            3: 600,
            4: 2400,
            5: 4800,
            6: 9600,
            9: 51873,
            16: 209413,
            17: 250960,
            21: 579916,
            30: 1987200
        }
    },
    wall: {
        w: WALL_W,
        f: 'w',
        p: {
            11: 11583,
            12: 23166,
            13: 44000,
            14: 79200,
            15: 118842,
            16: 166380,
            17: 232932,
            18: 302811,
            19: 393655,
            20: 511751,
            29: 5430000
        },
        m: {
            16: 13865,
            17: 19411,
            18: 25234,
            19: 32804,
            20: 42645,
            29: 452000
        },
        t: {
            2: 299,
            3: 790,
            4: 1500,
            5: 4201,
            6: 10587,
            7: 18060,
            8: 25284,
            9: 30340,
            10: 36226,
            11: 42009,
            12: 50567,
            13: 65089,
            14: 75783,
            15: 97322,
            16: 121653,
            17: 152903,
            18: 186676,
            19: 237821,
            20: 286546,
            29: 858223
        }
    },
    farm: {
        w: FARM_WOOD,
        t: FARM_TIME
    },
    sawmill: {
        f: FARM_WOOD,
        t: FARM_TIME,
        est: true
    },
    quarry: {
        w: half(FARM_WOOD, 1.2),
        f: half(FARM_WOOD, 1.2),
        t: FARM_TIME,
        est: true
    },
    mine: {
        w: half(FARM_WOOD, 1.5),
        f: half(FARM_WOOD, 1.5),
        t: FARM_TIME,
        est: true
    },
    barracks: BK,
    hospital: {
        w: [
            203,
            284,
            397,
            596,
            955,
            1720,
            3270,
            6530,
            0,
            26100,
            32200,
            64311,
            122191,
            220000,
            0,
            375000,
            525391
        ],
        p: {
            11: 3350,
            12: 6699,
            13: 12728,
            14: 22900,
            16: 39100,
            17: 54728
        },
        m: {
            16: 5860,
            17: 8209
        },
        t: [
            160,
            272,
            650,
            700,
            1005,
            1810,
            2965,
            4152,
            0,
            5838,
            7174,
            8512,
            11097,
            13300,
            0,
            20394,
            25268
        ]
    },
    tent: {
        w: [
            255,
            357,
            499,
            749,
            0,
            2159,
            4102,
            6531,
            13063,
            26126,
            40392,
            64311,
            153491,
            276284,
            414000,
            471410,
            659974,
            857966,
            1120000
        ],
        p: {
            11: 4207,
            12: 6699,
            13: 15988,
            14: 28779,
            15: 43200,
            16: 49105,
            17: 68747,
            18: 89371,
            19: 116000
        },
        m: {
            16: 7365,
            17: 10312,
            18: 13405,
            19: 17400
        },
        t: [
            160,
            252,
            650,
            700,
            0,
            1896,
            3037,
            4252,
            4876,
            5851,
            7348,
            8777,
            10639,
            13300,
            16625,
            20781,
            25977,
            32008,
            37582
        ]
    },
    drill: {
        w: [
            196,
            274,
            393,
            577,
            923,
            1662,
            3158,
            6317,
            12634,
            25268,
            50500,
            101073,
            192039,
            345671,
            518507,
            726000,
            1020000,
            1321156,
            1717503,
            2232754
        ],
        f: [
            98,
            137,
            192,
            288,
            461,
            831,
            1579,
            3158,
            6317,
            12634,
            25300,
            50536,
            96019,
            172835,
            259253,
            363000,
            508000,
            660578,
            858751,
            1116377
        ],
        p: {
            11: 6320,
            12: 12634,
            13: 24004,
            14: 43208,
            15: 64813,
            16: 90700,
            17: 127000,
            19: 214687,
            20: 279094
        },
        m: {
            16: 22700,
            17: 31800,
            19: 53671,
            20: 69773
        },
        t: FARM_TIME,
        estT: true
    },
    depot: {
        w: {
            2: 1260,
            3: 1760,
            4: 2650,
            5: 4230,
            6: 7620,
            7: 14500,
            10: 116000,
            11: 143000,
            15: 1462681,
            16: 1660000,
            17: 2330000,
            18: 3028117,
            19: 3940000,
            20: 5120000,
            21: 6650000,
            22: 8650000
        },
        p: {
            11: 14900,
            15: 152362,
            16: 173000,
            17: 243000,
            19: 410000,
            20: 533000,
            21: 693000,
            22: 901000
        },
        m: {
            16: 26000,
            17: 36400,
            18: 47314,
            19: 61500,
            20: 80000,
            21: 104000,
            22: 135000
        },
        t: FARM_TIME,
        estT: true
    },
    college: {
        w: {
            6: 8467,
            10: 128701,
            11: 171601,
            12: 343203,
            13: 625807,
            14: 1173757,
            15: 1760635,
            16: 2112762,
            17: 2957867,
            18: 3845228,
            20: 6498435,
            21: 8500000,
            23: 14300000,
            24: 18600000,
            25: 24100000,
            26: 31400000,
            27: 40800000,
            28: 53000000,
            29: 68900000,
            30: 89600000
        },
        p: {
            12: 28600,
            13: 54340,
            14: 97813,
            15: 146635,
            16: 176063,
            17: 246488,
            18: 320435,
            19: 417000,
            20: 541536,
            21: 704000,
            23: 1190000,
            30: 7470000
        },
        m: {
            16: 22007,
            17: 30811,
            18: 40054,
            19: 52100,
            20: 67692,
            21: 88000,
            27: 425000
        },
        t: FARM_TIME,
        estT: true
    },
    embassy: {
        w: {
            11: 92793,
            12: 185587,
            13: 352616,
            14: 625308,
            15: 952000,
            18: 1617238,
            19: 2100000
        },
        p: {
            11: 15465,
            12: 30931,
            13: 58769,
            14: 108884,
            15: 159000,
            18: 269539,
            19: 350000
        },
        m: {
            18: 67384,
            19: 87600
        },
        t: FARM_TIME,
        estT: true
    },
    tower: {
        w: WT,
        p: {
            11: 8110,
            12: 16200,
            13: 30800,
            14: 57008,
            15: 83217,
            16: 123161,
            17: 163106
        },
        m: {
            16: 13000,
            17: 24465
        },
        t: [
            0,
            113,
            296,
            562,
            1350,
            2900,
            5569,
            9359,
            11314,
            13248,
            15898,
            19423,
            24279,
            30498,
            36677,
            47051
        ]
    }
};
const TABLE_OF = [
    'castle',
    'sawmill',
    'barracks',
    'hospital',
    'depot',
    'farm',
    'quarry',
    'mine',
    'college',
    'barracks',
    'barracks',
    'barracks',
    'wall',
    'tower',
    'embassy',
    'drill',
    'tent'
];
Object.assign(TABLE_OF, {
    [MERCADO]: 'embassy',
    [SALAO]: 'embassy',
    [FERRARIA]: 'barracks',
    [TAVERNA]: 'drill',
    [POCO]: 'depot'
});
const TABLES = Object.fromEntries(Object.entries(COK).map(([k, d])=>[
        k,
        Object.fromEntries([
            'w',
            'f',
            'p',
            'm',
            't'
        ].map((c)=>{
            const src = c === 'f' && d.f === 'w' ? d.w : d[c], from = c === 'p' ? 11 : c === 'm' ? 16 : 1;
            const r = src ? series(src, from, c === 't' ? 1.2 : 1.3, 30, 1.1) : {
                v: Array(MAX_LEVEL + 1).fill(0),
                ok: Array(MAX_LEVEL + 1).fill(false)
            };
            if (d.est || c === 't' && d.estT) r.ok = r.ok.map(()=>false);
            return [
                c,
                r
            ];
        }))
    ]));
const BALANCE = Object.freeze({
    time: {
        4: .08,
        6: .14,
        8: .24,
        10: .36,
        12: .48,
        16: .6,
        30: .6,
        40: .45
    },
    cost: {
        8: .12,
        12: .115,
        16: .105,
        20: .1,
        25: .085,
        30: .065,
        40: .04
    },
    upkeep: [
        1,
        1,
        2,
        2
    ],
    hoursStored: 10
});
function ramp(o, l) {
    const k = Object.keys(o).map(Number).sort((a, b)=>a - b);
    if (l <= k[0]) return o[k[0]];
    for(let i = 1; i < k.length; i++)if (l <= k[i]) return o[k[i - 1]] + (o[k[i]] - o[k[i - 1]]) * (l - k[i - 1]) / (k[i] - k[i - 1]);
    return o[k[k.length - 1]];
}
const FATOR_CUSTO = Array.from({
    length: MAX_LEVEL + 1
}, (_, l)=>ramp(BALANCE.cost, l)), FATOR_TEMPO = Array.from({
    length: MAX_LEVEL + 1
}, (_, l)=>ramp(BALANCE.time, l));
function levelCost(t, l) {
    const d = TABLES[TABLE_OF[t]], f = FATOR_CUSTO[l] ?? ramp(BALANCE.cost, l), n = (c)=>Math.round(d[c].v[l] * f);
    const livre = l === 1 && (t === 1 || t === 5);
    return {
        cost: livre ? [
            0,
            0,
            0,
            0
        ] : [
            n('w'),
            n('f'),
            n('p'),
            n('m')
        ],
        sec: Math.max(2, Math.round(d.t.v[l] * (FATOR_TEMPO[l] ?? ramp(BALANCE.time, l)))),
        confirmed: !(t >= 9 && t <= 11) && [
            'w',
            'f',
            'p',
            'm'
        ].every((c)=>!d[c].v[l] || d[c].ok[l]),
        timeConfirmed: !(t >= 9 && t <= 11) && !!d.t.ok[l]
    };
}
const TIPO_POR_CHAVE = {
    castelo: 0,
    serraria: 1,
    quartel: 2,
    hospital: 3,
    armazem: 4,
    fazenda: 5,
    pedreira: 6,
    mina: 7,
    academia: 8,
    arqueiros: 9,
    estabulo: 10,
    oficina: 11,
    muralha: 12,
    farol: 13,
    embaixada: 14,
    praca: 15,
    tenda: TENDA,
    mercado: MERCADO,
    salao: SALAO,
    ferraria: FERRARIA,
    taverna: TAVERNA,
    poco: POCO
};
const castleNeeds = (l)=>Object.entries(RULES.castelo.requisitos[l] || {}).map(([k, n])=>[
            TIPO_POR_CHAVE[k],
            n
        ]);
function typeRequirements(t, l) {
    if (t === 0) return castleNeeds(l);
    const req = [
        [
            0,
            l
        ]
    ];
    if (t === 3 && l > 1) req.push([
        16,
        l
    ]);
    if (t === 13 && l > 1) req.push([
        5,
        l
    ]);
    return req;
}
const PRODUCES = {
    1: 0,
    5: 1,
    6: 2,
    7: 3
};
const RATE_TABLE = [
    series(FARM_RATE, 1, 1.05),
    series(FARM_RATE, 1, 1.05),
    series(IRON_RATE, 1, 1.06),
    series(IRON_RATE.map((v)=>Math.round(v / 2)), 1, 1.06)
];
RATE_TABLE[3].ok = RATE_TABLE[3].ok.map(()=>false);
const POWER_TABLE = {
    farm: series(FARM_POWER, 1, 1.2),
    sawmill: series(FARM_POWER, 1, 1.2),
    quarry: series(IRON_POWER, 1, 1.2),
    barracks: series([
        12,
        31,
        64,
        123,
        234,
        421,
        707,
        1094,
        1550,
        2087,
        2719,
        3492,
        4437,
        5592,
        7002,
        8726,
        10833,
        13407,
        16553,
        20397,
        24756,
        29700,
        35306,
        41663,
        48871,
        57046,
        66317,
        76829,
        88750,
        102269
    ]),
    hospital: series({
        11: 424,
        12: 544,
        13: 692,
        14: 872,
        15: 1092
    }, 1, 1.25),
    depot: series([
        7,
        18,
        38,
        73,
        139,
        251,
        421,
        652,
        923,
        1243,
        1620,
        2081,
        2644,
        3331,
        4172,
        5199,
        6454,
        7988,
        9863,
        12153,
        14750,
        17696
    ], 1, 1.2),
    wall: series({
        11: 3024,
        12: 3883,
        13: 4933,
        14: 6217,
        15: 7785
    }, 1, 1.25),
    embassy: series([
        5,
        15,
        31,
        60,
        114,
        205,
        345,
        534,
        756,
        1018
    ], 1, 1.25)
};
function buildingPower(i, l) {
    const p = POWER_TABLE[TABLE_OF[typeOf(i)]];
    return l > 0 && p ? p.v[l] : 0;
}
function totalPower(s) {
    return s.levels.reduce((a, l, i)=>a + buildingPower(i, l), 0);
}
const unitRate = (t, l)=>l > 0 && PRODUCES[t] !== undefined ? RATE_TABLE[PRODUCES[t]].v[l] : 0;
function baseRate(s, res) {
    return s.levels.reduce((a, l, i)=>a + (PRODUCES[typeOf(i)] === res ? unitRate(typeOf(i), l) : 0), 0);
}
const HOSPITAL_BEDS = 500;
const TENT_VOLUME = series({
    1: 10,
    2: 10,
    3: 20,
    4: 20,
    30: 150
}, 1), TENT_SPEED = series({
    1: 1,
    2: 2,
    3: 2,
    4: 3,
    30: 20
}, 1);
function tentBonus(s) {
    return slotsOf(TENDA).reduce((a, i)=>{
        const l = s.levels[i] || 0;
        return l ? [
            a[0] + TENT_VOLUME.v[l],
            a[1] + TENT_SPEED.v[l] / 100
        ] : a;
    }, [
        0,
        0
    ]);
}
function marchSize(s) {
    const p = s.levels[15] || 0, m = RULES.marcha;
    return Math.floor((m.porCastelo * s.levels[0] + m.porPraca * p + m.porPraca2 * p * p) * (1 + RULES.maestria.marchaPorNivel * (s.tech?.[15] || 0)));
}
function upkeepPerHour(s) {
    let total = 0;
    for(let k = 0; k < BALANCE.upkeep.length; k++){
        let tropas = s.army[k];
        for (const j of s.jobs)if (j.p && j.a) tropas += j.a[k] || 0;
        total += BALANCE.upkeep[k] * (1 + RULES.tropa.sustentoPorDegrau * ((s.tier?.[k] || 1) - 1)) * tropas;
    }
    return Math.ceil(total);
}
function embassyHelp(l) {
    return l ? {
        times: l + 2,
        sec: 30 + 3 * (l - 1)
    } : {
        times: 0,
        sec: 0
    };
}
const CITY_PLAN = {
    "quadro": [
        -1120,
        -1340,
        2240,
        2480
    ],
    "castelo": {
        "u": -15.0,
        "v": -13.5,
        "n": 5,
        "h": 232
    },
    "fonte": {
        "u": -1.6,
        "v": -9.9,
        "r": 1.75,
        "h": 112
    },
    "portao": {
        "u": 21.6,
        "v": -0.25,
        "larg": 3
    },
    "muro": {
        "u": 21.6,
        "v": 21.6,
        "esp": 1.25,
        "parapeito": 44
    },
    "lagos": [
        [
            [
                4.5,
                -7.6
            ],
            [
                11.6,
                -7.6
            ],
            [
                11.6,
                -2.2
            ],
            [
                4.5,
                -2.2
            ]
        ],
        [
            [
                4.5,
                1.7
            ],
            [
                11.6,
                1.7
            ],
            [
                11.6,
                7.2
            ],
            [
                10.6,
                8.2
            ],
            [
                4.5,
                8.2
            ]
        ]
    ],
    "escadas": [
        {
            "id": "real",
            "u": -11.25,
            "v": -9.75,
            "du": 0.7071067811865476,
            "dv": 0.7071067811865476,
            "larg": 4.2,
            "corr": 3.45,
            "de": 232,
            "ate": 112
        },
        {
            "id": "avenida",
            "u": 4.5,
            "v": -0.25,
            "du": 1,
            "dv": 0,
            "larg": 3.5,
            "corr": 3.3,
            "de": 112,
            "ate": 0
        },
        {
            "id": "sul",
            "u": -6.2,
            "v": 4.5,
            "du": 0,
            "dv": 1,
            "larg": 3,
            "corr": 2.0,
            "de": 112,
            "ate": 48
        },
        {
            "id": "leste",
            "u": 4.5,
            "v": -13.3,
            "du": 1,
            "dv": 0,
            "larg": 2.2,
            "corr": 1.15,
            "de": 112,
            "ate": 72
        },
        {
            "id": "encosta",
            "u": -9.3,
            "v": 11.7,
            "du": 1,
            "dv": 0,
            "larg": 1.8,
            "corr": 0.75,
            "de": 72,
            "ate": 48
        },
        {
            "id": "campo",
            "u": -3.35,
            "v": 14.5,
            "du": 0,
            "dv": 1,
            "larg": 1.9,
            "corr": 1.4,
            "de": 48,
            "ate": 0
        }
    ],
    "nos": [
        [
            -12.4,
            -10.9,
            232
        ],
        [
            -11.25,
            -9.75,
            232
        ],
        [
            -8.75,
            -7.25,
            112
        ],
        [
            -6.4,
            -4.2,
            112
        ],
        [
            -4.3,
            -1.2,
            112
        ],
        [
            0.75,
            -0.55,
            112
        ],
        [
            4.5,
            -0.25,
            112
        ],
        [
            7.8,
            -0.25,
            0
        ],
        [
            12.6,
            -0.25,
            0
        ],
        [
            15.4,
            -2.35,
            0
        ],
        [
            15.4,
            1.85,
            0
        ],
        [
            18.2,
            -0.25,
            0
        ],
        [
            21.4,
            -0.25,
            0
        ],
        [
            26,
            -0.25,
            -10
        ],
        [
            -4.75,
            -7.4,
            112
        ],
        [
            -4.75,
            -12.6,
            112
        ],
        [
            -1.4,
            -13.75,
            112
        ],
        [
            0.55,
            -7.35,
            112
        ],
        [
            4.5,
            -13.3,
            112
        ],
        [
            5.65,
            -13.3,
            72
        ],
        [
            8.5,
            -13.2,
            72
        ],
        [
            -8.6,
            0.45,
            112
        ],
        [
            -9.5,
            0.45,
            112
        ],
        [
            -13.4,
            -0.35,
            112
        ],
        [
            -16.95,
            -0.35,
            112
        ],
        [
            -16.95,
            6.7,
            112
        ],
        [
            -6.2,
            1.2,
            112
        ],
        [
            -6.2,
            4.5,
            112
        ],
        [
            -6.2,
            6.5,
            48
        ],
        [
            -6.2,
            8.5,
            48
        ],
        [
            -0.6,
            8.5,
            48
        ],
        [
            3,
            8.5,
            48
        ],
        [
            -3.45,
            8.5,
            48
        ],
        [
            -3.35,
            11.7,
            48
        ],
        [
            -1.6,
            11.4,
            48
        ],
        [
            -3.35,
            14.5,
            48
        ],
        [
            -3.35,
            15.4,
            0
        ],
        [
            -6.3,
            11.7,
            48
        ],
        [
            -8.55,
            11.7,
            48
        ],
        [
            -9.3,
            11.7,
            72
        ],
        [
            4.0,
            15.4,
            0
        ],
        [
            11.55,
            15.4,
            0
        ],
        [
            7.65,
            15.4,
            0
        ],
        [
            7.65,
            10.2,
            0
        ],
        [
            11.55,
            10.85,
            0
        ],
        [
            -15.1,
            15.4,
            0
        ],
        [
            -7.7,
            15.4,
            0
        ],
        [
            15.4,
            3.7,
            0
        ],
        [
            15.4,
            17.6,
            0
        ],
        [
            15.4,
            -4.3,
            0
        ],
        [
            15.4,
            -13.4,
            0
        ],
        [
            15.4,
            10.85,
            0
        ],
        [
            -9.6,
            10.2,
            72
        ],
        [
            -16.3,
            10.2,
            72
        ]
    ],
    "ruas": [
        [
            0,
            1
        ],
        [
            1,
            2
        ],
        [
            2,
            3
        ],
        [
            3,
            4
        ],
        [
            4,
            5
        ],
        [
            5,
            6
        ],
        [
            6,
            7
        ],
        [
            7,
            8
        ],
        [
            8,
            9
        ],
        [
            8,
            10
        ],
        [
            9,
            11
        ],
        [
            10,
            11
        ],
        [
            11,
            12
        ],
        [
            12,
            13
        ],
        [
            3,
            14
        ],
        [
            14,
            15
        ],
        [
            15,
            16
        ],
        [
            14,
            17
        ],
        [
            17,
            5
        ],
        [
            16,
            18
        ],
        [
            18,
            19
        ],
        [
            19,
            20
        ],
        [
            4,
            26
        ],
        [
            26,
            21
        ],
        [
            21,
            22
        ],
        [
            22,
            23
        ],
        [
            23,
            24
        ],
        [
            24,
            25
        ],
        [
            26,
            27
        ],
        [
            27,
            28
        ],
        [
            28,
            29
        ],
        [
            29,
            32
        ],
        [
            32,
            30
        ],
        [
            30,
            31
        ],
        [
            32,
            33
        ],
        [
            33,
            35
        ],
        [
            33,
            34
        ],
        [
            35,
            36
        ],
        [
            29,
            37
        ],
        [
            37,
            38
        ],
        [
            37,
            33
        ],
        [
            38,
            39
        ],
        [
            36,
            40
        ],
        [
            40,
            42
        ],
        [
            42,
            41
        ],
        [
            42,
            43
        ],
        [
            41,
            44
        ],
        [
            44,
            51
        ],
        [
            36,
            46
        ],
        [
            46,
            45
        ],
        [
            10,
            47
        ],
        [
            47,
            51
        ],
        [
            51,
            48
        ],
        [
            9,
            49
        ],
        [
            49,
            50
        ],
        [
            39,
            52
        ],
        [
            52,
            53
        ]
    ],
    "portas": [
        [
            19,
            2.26,
            -13.47,
            2.39,
            -15.15
        ],
        [
            26,
            -16.95,
            -0.35,
            -17.66,
            -1.35
        ],
        [
            25,
            -12.15,
            -0.09,
            -11.9,
            -1.35
        ],
        [
            19,
            2.75,
            -13.43,
            2.61,
            -11.65
        ],
        [
            26,
            -15.2,
            -0.35,
            -15.2,
            -1.35
        ],
        [
            18,
            0.61,
            -5.14,
            1.05,
            -5.16
        ],
        [
            4,
            -0.76,
            -0.74,
            -1.01,
            1.25
        ],
        [
            27,
            -16.95,
            2.5,
            -17.25,
            2.5
        ],
        [
            16,
            -3.66,
            -12.98,
            -4.4,
            -15.15
        ],
        [
            27,
            -16.95,
            6.7,
            -17.25,
            6.7
        ],
        [
            21,
            6.71,
            -13.26,
            6.65,
            -11.55
        ],
        [
            21,
            8.5,
            -13.2,
            9.17,
            -12.35
        ],
        [
            56,
            -12.6,
            10.2,
            -12.6,
            10.95
        ],
        [
            56,
            -16.1,
            10.2,
            -16.1,
            10.95
        ],
        [
            38,
            -6.25,
            10.25,
            -6.53,
            10.24
        ],
        [
            38,
            -6.25,
            10.16,
            -6.08,
            10.16
        ],
        [
            39,
            -7.7,
            11.7,
            -7.7,
            11.92
        ],
        [
            40,
            -4.9,
            11.7,
            -4.9,
            11.92
        ],
        [
            32,
            -2.7,
            8.5,
            -2.7,
            7.83
        ],
        [
            33,
            0.1,
            8.5,
            0.1,
            7.83
        ],
        [
            33,
            2.9,
            8.5,
            2.9,
            7.83
        ],
        [
            51,
            15.4,
            4.0,
            14.78,
            4.0
        ],
        [
            54,
            15.4,
            -4.5,
            14.78,
            -4.5
        ],
        [
            51,
            15.4,
            4.0,
            16.02,
            4.0
        ],
        [
            54,
            15.4,
            -10.3,
            16.02,
            -10.3
        ],
        [
            51,
            15.4,
            6.8,
            14.78,
            6.8
        ],
        [
            51,
            15.4,
            6.8,
            16.02,
            6.8
        ],
        [
            54,
            15.4,
            -7.3,
            14.78,
            -7.3
        ],
        [
            54,
            15.4,
            -13.1,
            16.02,
            -13.1
        ],
        [
            45,
            7.65,
            10.6,
            7.17,
            10.6
        ],
        [
            45,
            7.65,
            10.6,
            8.12,
            10.6
        ],
        [
            54,
            15.4,
            -10.1,
            14.78,
            -10.1
        ],
        [
            51,
            15.4,
            9.6,
            16.02,
            9.6
        ],
        [
            45,
            7.65,
            13.6,
            7.17,
            13.6
        ],
        [
            45,
            7.65,
            13.6,
            8.12,
            13.6
        ],
        [
            52,
            15.4,
            12.4,
            16.02,
            12.4
        ],
        [
            43,
            6.0,
            15.4,
            6.0,
            16.02
        ],
        [
            44,
            9.3,
            15.4,
            9.3,
            16.02
        ],
        [
            54,
            15.4,
            -12.9,
            14.78,
            -12.9
        ],
        [
            42,
            1.6,
            15.4,
            1.6,
            16.02
        ],
        [
            52,
            15.4,
            14.9,
            14.78,
            14.9
        ],
        [
            42,
            -1.3,
            15.4,
            -1.3,
            16.02
        ],
        [
            52,
            15.4,
            15.2,
            16.02,
            15.2
        ],
        [
            48,
            -6.4,
            15.4,
            -6.4,
            16.02
        ],
        [
            52,
            15.4,
            17.6,
            14.78,
            17.63
        ],
        [
            49,
            -9.3,
            15.4,
            -9.3,
            16.02
        ],
        [
            49,
            -12.2,
            15.4,
            -12.2,
            16.02
        ],
        [
            49,
            -15.1,
            15.4,
            -15.1,
            16.02
        ]
    ],
    "trono": 0,
    "saida": 12,
    "lotes": [
        [
            2.5,
            -16.6,
            2.9,
            112,
            1,
            "principal",
            "administrativo"
        ],
        [
            -18.7,
            -2.8,
            2.9,
            112,
            1,
            "principal",
            "militar"
        ],
        [
            -11.6,
            -2.8,
            2.9,
            112,
            2,
            "principal",
            "militar"
        ],
        [
            2.5,
            -10.2,
            2.9,
            112,
            3,
            "principal",
            "administrativo"
        ],
        [
            -15.2,
            -2.8,
            2.9,
            112,
            3,
            "principal",
            "militar"
        ],
        [
            2.5,
            -5.2,
            2.9,
            112,
            3,
            "principal",
            "administrativo"
        ],
        [
            -1.2,
            2.7,
            2.9,
            112,
            4,
            "principal",
            "administrativo"
        ],
        [
            -18.7,
            2.5,
            2.9,
            112,
            4,
            "principal",
            "militar"
        ],
        [
            -4.9,
            -16.6,
            2.9,
            112,
            5,
            "principal",
            "administrativo"
        ],
        [
            -18.7,
            6.7,
            2.9,
            112,
            6,
            "principal",
            "militar"
        ],
        [
            6.6,
            -10.1,
            2.9,
            72,
            7,
            "principal",
            "administrativo"
        ],
        [
            10.3,
            -10.9,
            2.9,
            72,
            8,
            "principal",
            "administrativo"
        ],
        [
            -12.6,
            12.4,
            2.9,
            72,
            8,
            "principal",
            "militar"
        ],
        [
            -16.1,
            12.4,
            2.9,
            72,
            10,
            "principal",
            "militar"
        ],
        [
            -7.7,
            10.2,
            2.35,
            48,
            2,
            "produtivo",
            "economico"
        ],
        [
            -4.9,
            10.2,
            2.35,
            48,
            1,
            "produtivo",
            "economico"
        ],
        [
            -7.7,
            13.1,
            2.35,
            48,
            1,
            "produtivo",
            "economico"
        ],
        [
            -4.9,
            13.1,
            2.35,
            48,
            3,
            "produtivo",
            "economico"
        ],
        [
            -2.7,
            6.65,
            2.35,
            48,
            4,
            "produtivo",
            "economico"
        ],
        [
            0.1,
            6.65,
            2.35,
            48,
            1,
            "produtivo",
            "economico"
        ],
        [
            2.9,
            6.65,
            2.35,
            48,
            1,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            4.0,
            2.35,
            0,
            10,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            -4.5,
            2.35,
            0,
            10,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            4.0,
            2.35,
            0,
            12,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            -10.3,
            2.35,
            0,
            20,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            6.8,
            2.35,
            0,
            16,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            6.8,
            2.35,
            0,
            18,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            -7.3,
            2.35,
            0,
            14,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            -13.1,
            2.35,
            0,
            26,
            "produtivo",
            "economico"
        ],
        [
            6.0,
            10.6,
            2.35,
            0,
            6,
            "produtivo",
            "economico"
        ],
        [
            9.3,
            10.6,
            2.35,
            0,
            24,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            -10.1,
            2.35,
            0,
            8,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            9.6,
            2.35,
            0,
            22,
            "produtivo",
            "economico"
        ],
        [
            6.0,
            13.6,
            2.35,
            0,
            24,
            "produtivo",
            "economico"
        ],
        [
            9.3,
            13.6,
            2.35,
            0,
            22,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            12.4,
            2.35,
            0,
            20,
            "produtivo",
            "economico"
        ],
        [
            6.0,
            17.2,
            2.35,
            0,
            20,
            "produtivo",
            "economico"
        ],
        [
            9.3,
            17.2,
            2.35,
            0,
            24,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            -12.9,
            2.35,
            0,
            18,
            "produtivo",
            "economico"
        ],
        [
            1.6,
            17.2,
            2.35,
            0,
            12,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            14.9,
            2.35,
            0,
            28,
            "produtivo",
            "economico"
        ],
        [
            -1.3,
            17.2,
            2.35,
            0,
            14,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            15.2,
            2.35,
            0,
            26,
            "produtivo",
            "economico"
        ],
        [
            -6.4,
            17.2,
            2.35,
            0,
            6,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            17.7,
            2.35,
            0,
            28,
            "produtivo",
            "economico"
        ],
        [
            -9.3,
            17.2,
            2.35,
            0,
            16,
            "produtivo",
            "economico"
        ],
        [
            -12.2,
            17.2,
            2.35,
            0,
            22,
            "produtivo",
            "economico"
        ],
        [
            -15.1,
            17.2,
            2.35,
            0,
            30,
            "produtivo",
            "economico"
        ]
    ],
    "decor": [
        [
            "Jardim da Rainha",
            -18.9,
            -10.2,
            1.7,
            3.4,
            232
        ],
        [
            "Jardim do Rei",
            -11.6,
            -17.3,
            3.4,
            1.7,
            232
        ],
        [
            "Fonte Real",
            -1.6,
            -9.9,
            5.2,
            5.6,
            112
        ],
        [
            "Mirante da Cachoeira",
            -1.2,
            -17.0,
            3.0,
            2.6,
            112
        ],
        [
            "Pra\u00e7a do Rei Fundador",
            -1.9,
            -3.9,
            4.3,
            4.3,
            112
        ],
        [
            "P\u00e1tio de Treino",
            -13.7,
            5.0,
            5.6,
            4.6,
            112
        ],
        [
            "Grande Carvalho",
            1.1,
            11.2,
            4.4,
            4.3,
            48
        ],
        [
            "Memorial dos Guerreiros",
            8.3,
            -15.9,
            5.4,
            3.6,
            72
        ],
        [
            "Largo do Cavaleiro",
            15.4,
            -0.25,
            5.2,
            5.2,
            0
        ],
        [
            "Jardim do Espelho",
            17.2,
            -6.1,
            2.7,
            5.2,
            0
        ],
        [
            "Colunata dos Her\u00f3is",
            13.6,
            10.85,
            2.7,
            5.0,
            0
        ],
        [
            "Jardim de Pedra",
            -3.9,
            17.5,
            2.3,
            2.0,
            0
        ],
        [
            "Recanto do Outono",
            17.2,
            18.1,
            2.8,
            2.4,
            0
        ]
    ]
};
const cellX = 32, cellY = 20, CITY_LAYOUT_REVISION = 12, FIXED_LOT = 0;
const CITY_LOTS = CITY_PLAN.lotes.map(([u, v, n, h, nivel, uso, bairro], k)=>({
        id: k + 1,
        u,
        v,
        n,
        h,
        nivel,
        uso,
        bairro
    }));
const CITY_DECOR = CITY_PLAN.decor.map(([nome, u, v, du, dv, h], k)=>({
        id: k + 1,
        nome,
        u,
        v,
        du,
        dv,
        h
    }));
const UNLOCK_LEVELS = [
    ...new Set(CITY_LOTS.map((l)=>l.nivel))
].sort((a, b)=>a - b), TERRITORY_COMPLETE = UNLOCK_LEVELS[UNLOCK_LEVELS.length - 1];
const cityLot = (id)=>Number.isInteger(id) && id > 0 ? CITY_LOTS[id - 1] : undefined;
function parcelPoint(u, v, h = 0) {
    return [
        (u - v) * cellX,
        (u + v) * cellY - h
    ];
}
function parcelInverse(x, y) {
    return [
        (x / cellX + y / cellY) / 2,
        (y / cellY - x / cellX) / 2
    ];
}
function cityDistrict(level) {
    const n = Math.max(1, Number(level) || 1);
    let d = 0;
    while(d < UNLOCK_LEVELS.length - 1 && n >= UNLOCK_LEVELS[d + 1])d++;
    return d;
}
function nextCityUnlock(level) {
    return level >= TERRITORY_COMPLETE ? null : UNLOCK_LEVELS.find((l)=>l > level);
}
function lotUnlocked(id, level) {
    const l = cityLot(id);
    return !!l && level >= l.nivel;
}
function cityUnlockedLots(level) {
    return CITY_LOTS.filter((l)=>level >= l.nivel).length;
}
function requiredCityLevel(id) {
    return cityLot(id)?.nivel ?? null;
}
const lotName = (id)=>{
    if (id < 0) return 'Anexo · ' + names[-id];
    const l = cityLot(id);
    return l ? ({
        administrativo: 'Bairro dos ofícios',
        militar: 'Pátio das armas',
        economico: 'Bairro dos produtores'
    })[l.bairro] + ' · lote ' + id : 'Lugar fixo';
};
function parcelActive(s, i) {
    return s.levels[i] > 0 || s.jobs.some((j)=>j.kind === 'build' && j.i === i);
}
function lotOwner(s, id) {
    return s.layout ? s.layout.findIndex((p, k)=>p === id && k !== 0 && k !== 12 && parcelActive(s, k)) : -1;
}
const lotUse = (i)=>UNIT_UNLOCKS[typeOf(i)] ? 'produtivo' : 'principal';
const lotsOpen = (uso, nivel)=>CITY_LOTS.filter((l)=>l.uso === uso && nivel >= l.nivel).length;
const typeActive = (s, t)=>slotsOf(t).some((i)=>parcelActive(s, i));
function reservedTypes(s, i) {
    return Object.keys(UNIT_UNLOCKS).map(Number).filter((t)=>t !== typeOf(i) && UNLOCKS[t].nivel <= s.levels[0] + 1 && !typeActive(s, t));
}
function lotRoom(s, i) {
    const uso = lotUse(i), donos = new Set((s.layout || []).filter((p, k)=>p > 0 && k !== i)), usadas = names.reduce((n, _, k)=>n + (k !== i && k !== 0 && k !== 12 && lotUse(k) === uso && parcelActive(s, k) && !(s.layout?.[k] < 0) ? 1 : 0), 0);
    const livres = s.layout ? CITY_LOTS.filter((l)=>l.uso === uso && s.levels[0] >= l.nivel && !donos.has(l.id)).length : Math.max(0, lotsOpen(uso, s.levels[0]) - usadas);
    const primeira = !typeActive(s, typeOf(i)), reserva = uso === 'produtivo' && !primeira ? reservedTypes(s, i) : [];
    return {
        livres,
        primeira,
        reserva,
        cabe: primeira || livres > reserva.length
    };
}
function nextLotLevel(uso, nivel) {
    const l = CITY_LOTS.filter((l)=>l.uso === uso && l.nivel > nivel).map((l)=>l.nivel);
    return l.length ? Math.min(...l) : null;
}
function parcelFit(s, i, id) {
    if (!Number.isInteger(i) || i < 0 || i >= names.length) return false;
    if (i === 0 || i === 12) return id === FIXED_LOT;
    const l = cityLot(id);
    if (!l || l.uso !== lotUse(i)) return false;
    const k = lotOwner(s, id);
    if (k >= 0 && k !== i) return false;
    const obra = !parcelActive(s, i), vaga = obra ? lotRoom(s, i) : null;
    if (vaga && !vaga.cabe) return false;
    if (s.levels[0] >= l.nivel) return true;
    return !!vaga && vaga.primeira && !vaga.livres && id === firstClosedLot(s, l.uso);
}
const placeFit = parcelFit;
function firstClosedLot(s, uso) {
    return CITY_LOTS.filter((l)=>l.uso === uso && lotOwner(s, l.id) < 0).sort((a, b)=>a.nivel - b.nivel || a.id - b.id)[0]?.id ?? null;
}
const MILITARY_TYPES = [
    2,
    9,
    10,
    11,
    13,
    15,
    SALAO,
    FERRARIA
];
function lotTaste(i, l) {
    return l.uso === 'produtivo' || l.bairro === 'militar' === MILITARY_TYPES.includes(typeOf(i)) ? 0 : 8;
}
const URBANISMO = {
    junto: 1,
    alcance: 9,
    degrau: .9,
    barreira: .55,
    caminho: .035,
    invade: .8,
    futuro: .55,
    fechado: 200
};
const VIZINHO = 4.1;
const lotGeometry = ()=>{
    const n = CITY_LOTS.length, dist = CITY_LOTS.map(()=>new Float64Array(n)), viz = CITY_LOTS.map(()=>[]);
    const lagos = CITY_PLAN.lagos, ruas = CITY_PLAN.ruas.map(([a, b])=>[
            CITY_PLAN.nos[a],
            CITY_PLAN.nos[b]
        ]);
    const lado = (p, q, r)=>(q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const cruza = (p, q, a, b)=>lado(p, q, a) * lado(p, q, b) < 0 && lado(a, b, p) * lado(a, b, q) < 0;
    const obstaculo = (a, b)=>{
        const p = [
            a.u,
            a.v
        ], q = [
            b.u,
            b.v
        ];
        if (ruas.some(([x, y])=>cruza(p, q, x, y))) return true;
        if (lagos.some((l)=>l.some((x, k)=>cruza(p, q, x, l[(k + 1) % l.length])))) return true;
        return CITY_DECOR.some((d)=>{
            const x0 = d.u - d.du / 2, x1 = d.u + d.du / 2, y0 = d.v - d.dv / 2, y1 = d.v + d.dv / 2;
            return cruza(p, q, [
                x0,
                y0
            ], [
                x1,
                y1
            ]) || cruza(p, q, [
                x0,
                y1
            ], [
                x1,
                y0
            ]);
        });
    };
    for(let a = 0; a < n; a++)for(let b = 0; b < a; b++){
        const x = CITY_LOTS[a], y = CITY_LOTS[b], reta = Math.hypot(x.u - y.u, x.v - y.v);
        const d = reta + Math.abs(x.h - y.h) / 48 * URBANISMO.degrau + (reta < 12 && obstaculo(x, y) ? URBANISMO.barreira : 0);
        dist[a][b] = dist[b][a] = d;
        if (x.uso === y.uso && x.uso === 'produtivo' && x.h === y.h && reta <= VIZINHO) {
            viz[a].push(b + 1);
            viz[b].push(a + 1);
        }
    }
    return {
        dist,
        viz,
        passo: CITY_LOTS.map((l)=>lotPath(l.id).reduce((t, p, k, c)=>k ? t + Math.hypot(p[0] - c[k - 1][0], p[1] - c[k - 1][1]) : 0, 0))
    };
};
let lotGeometryMemo = null;
const lotGeo = ()=>lotGeometryMemo || (lotGeometryMemo = lotGeometry());
function clusterScore(s, i, l) {
    const { dist, viz, passo } = lotGeo(), t = typeOf(i), k = l.id - 1, irmas = [], donos = new Map();
    s.layout?.forEach((p, j)=>{
        if (p > 0 && j !== i && j !== 12 && lotUse(j) === 'produtivo' && parcelActive(s, j)) {
            donos.set(p, typeOf(j));
            if (typeOf(j) === t) irmas.push(p - 1);
        }
    });
    let nota = passo[k] * URBANISMO.caminho + (s.levels[0] < l.nivel ? URBANISMO.fechado + l.nivel : l.nivel * .02);
    if (irmas.length) {
        let q = 0;
        for (const m of irmas){
            const d = Math.min(URBANISMO.alcance, dist[k][m]);
            q += d * d;
        }
        nota += q / irmas.length * URBANISMO.junto;
    } else {
        let espaco = 0;
        for (const v of viz[k])if (!donos.has(v)) espaco += 1 / (1 + Math.max(0, cityLot(v).nivel - s.levels[0]) * .12);
        nota -= espaco * URBANISMO.futuro;
    }
    for (const v of viz[k]){
        const o = donos.get(v);
        if (o !== undefined && o !== t && unitCount(s, o) < slotsOf(o).length) nota += URBANISMO.invade;
    }
    return nota;
}
function suggestParcel(s, i, alvo = null, travados = false) {
    if (i === 0 || i === 12) return FIXED_LOT;
    let melhor = null, nota = Infinity;
    const uso = lotUse(i), grupo = uso === 'produtivo' && !alvo;
    for (const l of CITY_LOTS){
        if (l.uso !== uso || !travados && !parcelFit(s, i, l.id) || lotOwner(s, l.id) >= 0 && lotOwner(s, l.id) !== i) continue;
        const n = grupo ? clusterScore(s, i, l) + l.id * 1e-6 : lotTaste(i, l) + (alvo ? Math.hypot(l.u - alvo[0], l.v - alvo[1]) : l.id * .01) + (s.levels[0] < l.nivel ? 200 + l.nivel : l.nivel * .001);
        if (n < nota - 1e-9) {
            nota = n;
            melhor = l.id;
        }
    }
    return melhor;
}
function releaseLot(s, i) {
    if (!s.layout) return;
    const lote = s.layout[i], anexos = s.layout.map((p, k)=>p === -i && i > 0 ? k : -1).filter((k)=>k >= 0);
    s.layout[i] = null;
    if (anexos.length) {
        s.layout[anexos[0]] = lote;
        for (const k of anexos.slice(1))s.layout[k] = -anexos[0];
    }
}
const annexesOf = (s, i)=>s.layout ? s.layout.map((p, k)=>i > 0 && p === -i ? k : -1).filter((k)=>k >= 0) : [];
const OLD_GRIDS = [
    [
        10,
        100,
        50
    ],
    [
        7,
        100,
        84
    ],
    [
        4,
        52,
        36
    ],
    [
        3,
        40,
        40
    ],
    [
        0,
        13,
        13
    ]
];
const LOTS_11 = [
    [
        -4.9,
        -16.6
    ],
    [
        -1.2,
        -16.6
    ],
    [
        2.5,
        -16.6
    ],
    [
        2.5,
        -10.2
    ],
    [
        2.5,
        -5.2
    ],
    [
        -1.2,
        2.7
    ],
    [
        -11.6,
        -2.6
    ],
    [
        -15.1,
        -2.6
    ],
    [
        -18.6,
        -2.6
    ],
    [
        -11.7,
        3.7
    ],
    [
        -15.1,
        3.7
    ],
    [
        -18.6,
        3.7
    ],
    [
        -14.2,
        7.3
    ],
    [
        -17.8,
        7.3
    ],
    [
        -2.9,
        6.6
    ],
    [
        0,
        6.6
    ],
    [
        2.9,
        6.6
    ],
    [
        -7.7,
        10.2
    ],
    [
        -4.9,
        10.2
    ],
    [
        -1.8,
        10.2
    ],
    [
        1,
        10.2
    ],
    [
        -7.7,
        13.2
    ],
    [
        -4.9,
        13.2
    ],
    [
        -1.6,
        13.2
    ],
    [
        1.1,
        13.2
    ],
    [
        -16.6,
        11.9
    ],
    [
        -13.8,
        11.9
    ],
    [
        -11,
        11.9
    ],
    [
        13.6,
        3.7
    ],
    [
        13.6,
        -4.3
    ],
    [
        17.2,
        3.7
    ],
    [
        17.2,
        -4.3
    ],
    [
        6.4,
        -9.4
    ],
    [
        9.9,
        -10.0
    ],
    [
        6.4,
        -16.9
    ],
    [
        9.9,
        -16.9
    ],
    [
        7.4,
        -13.2
    ],
    [
        13.6,
        -7.1
    ],
    [
        17.2,
        -7.1
    ],
    [
        13.6,
        6.5
    ],
    [
        17.2,
        6.5
    ],
    [
        13.6,
        9.3
    ],
    [
        17.2,
        9.3
    ],
    [
        13.6,
        -9.9
    ],
    [
        17.2,
        -9.9
    ],
    [
        13.6,
        -12.7
    ],
    [
        17.2,
        -12.7
    ],
    [
        6.0,
        10.6
    ],
    [
        9.2,
        10.6
    ],
    [
        6.0,
        13.6
    ],
    [
        9.2,
        13.6
    ],
    [
        13.6,
        12.1
    ],
    [
        17.2,
        12.1
    ],
    [
        6.0,
        17.2
    ],
    [
        9.2,
        17.2
    ],
    [
        1.6,
        17.2
    ],
    [
        -1.4,
        17.2
    ],
    [
        -6.2,
        17.2
    ],
    [
        -9.2,
        17.2
    ],
    [
        13.6,
        14.9
    ],
    [
        17.2,
        14.9
    ],
    [
        13.6,
        17.6
    ],
    [
        17.2,
        17.6
    ],
    [
        -12.2,
        17.2
    ],
    [
        -15.2,
        17.2
    ],
    [
        13.6,
        -15.6
    ]
];
function arrangeCity(s, alvos) {
    const next = Array(names.length).fill(null), copia = {
        ...s,
        layout: next
    }, ativos = names.map((_, i)=>i).filter((i)=>i && i !== 12 && parcelActive(s, i));
    for (const i of [
        0,
        12
    ])if (parcelActive(s, i)) next[i] = FIXED_LOT;
    const nivel = (i)=>s.levels[i] || 0, longe = (i)=>{
        const a = alvos?.get(i);
        return a ? Math.hypot(a[0], a[1]) : 0;
    }, unicas = ativos.filter((i)=>lotUse(i) === 'principal').sort((a, b)=>longe(a) - longe(b) || a - b);
    const ordem = (i)=>slotsOf(typeOf(i)).indexOf(i), repetidas = ativos.filter((i)=>lotUse(i) === 'produtivo').sort((a, b)=>nivel(b) - nivel(a) || ordem(a) - ordem(b) || a - b), vistos = new Set(), primeiras = repetidas.filter((i)=>!vistos.has(typeOf(i)) && vistos.add(typeOf(i)));
    for (const i of [
        ...unicas,
        ...primeiras,
        ...repetidas.filter((i)=>!primeiras.includes(i))
    ]){
        const lote = suggestParcel(copia, i, alvos?.get(i) ?? null, true);
        if (lote !== null) {
            next[i] = lote;
            continue;
        }
        const donos = slotsOf(typeOf(i)).filter((k)=>next[k] > 0).sort((a, b)=>annexesOf(copia, a).length - annexesOf(copia, b).length || a - b);
        if (!donos.length) throw Error('SAVE');
        next[i] = -donos[0];
    }
    return next;
}
function migrateCityLayout(s) {
    if (s.layout === undefined || s.cityLayoutRevision === CITY_LAYOUT_REVISION) return false;
    const rev = s.cityLayoutRevision ?? 0, antigo = s.layout;
    if (!Number.isInteger(rev) || rev < 0 || rev >= CITY_LAYOUT_REVISION || !Array.isArray(antigo) || antigo.length !== names.length) throw Error('SAVE');
    const alvos = new Map(), vistos = new Set(), [, centro, meio] = OLD_GRIDS.find((g)=>rev >= g[0]);
    for(let i = 0; i < antigo.length; i++){
        const p = antigo[i];
        if (!parcelActive(s, i)) {
            if (p !== null) throw Error('SAVE');
            continue;
        }
        if (rev === 11) {
            if (i === 0 || i === 12) {
                if (p !== FIXED_LOT) throw Error('SAVE');
                continue;
            }
            if (!Number.isInteger(p) || !LOTS_11[p - 1] || vistos.has(p)) throw Error('SAVE');
            vistos.add(p);
            alvos.set(i, LOTS_11[p - 1]);
            continue;
        }
        if (!Array.isArray(p) || p.length !== 2 || !p.every((n)=>Number.isInteger(n) && n >= 0 && n < 200) || vistos.has(String(p))) throw Error('SAVE');
        vistos.add(String(p));
        if (i !== 0 && i !== 12) alvos.set(i, [
            (p[0] + 1 - centro) / meio * 19,
            (p[1] + 1 - centro) / meio * 19
        ]);
    }
    s.layout = arrangeCity(s, alvos);
    s.cityLayoutRevision = CITY_LAYOUT_REVISION;
    delete s.keptSectors;
    if (!validLayout(s)) throw Error('SAVE');
    return true;
}
function ensureLayout(s) {
    if (s.layout !== undefined) return migrateCityLayout(s);
    s.layout = arrangeCity(s, null);
    s.cityLayoutRevision = CITY_LAYOUT_REVISION;
    return true;
}
function validLayout(s) {
    if (s.layout === undefined) return true;
    if (!Array.isArray(s.layout) || s.layout.length !== names.length) return false;
    const usados = new Set();
    return s.layout.every((p, i)=>{
        if (!parcelActive(s, i)) return p === null;
        if (i === 0 || i === 12) return p === FIXED_LOT;
        if (Number.isInteger(p) && p < 0) return -p < names.length && -p !== i && typeOf(-p) === typeOf(i) && parcelActive(s, -p) && s.layout[-p] > 0;
        if (!cityLot(p) || cityLot(p).uso !== lotUse(i) || usados.has(p)) return false;
        usados.add(p);
        return true;
    });
}
function cityGatePoint() {
    return parcelPoint(CITY_PLAN.portao.u, CITY_PLAN.portao.v, 0);
}
function buildingPosition(s, i) {
    if (i === 12) return cityGatePoint();
    if (i === 0) {
        const c = CITY_PLAN.castelo;
        return parcelPoint(c.u + c.n * .32, c.v + c.n * .32, c.h);
    }
    const p = s.layout?.[i], l = cityLot(p < 0 ? s.layout[-p] : p) || CITY_LOTS[0];
    return parcelPoint(l.u + l.n * .30, l.v + l.n * .30, l.h);
}
const STREET_NODES = CITY_PLAN.nos, STREET_EDGES = CITY_PLAN.ruas;
const streetLength = (a, b)=>Math.hypot(a[0] - b[0], a[1] - b[1]);
const streetTree = (()=>{
    const dist = STREET_NODES.map(()=>Infinity), pai = STREET_NODES.map(()=>-1), feito = STREET_NODES.map(()=>false);
    dist[CITY_PLAN.trono] = 0;
    for(;;){
        let n = -1;
        for(let i = 0; i < dist.length; i++)if (!feito[i] && dist[i] < Infinity && (n < 0 || dist[i] < dist[n])) n = i;
        if (n < 0) break;
        feito[n] = true;
        for (const [a, b] of STREET_EDGES){
            const m = a === n ? b : b === n ? a : -1;
            if (m < 0) continue;
            const d = dist[n] + streetLength(STREET_NODES[a], STREET_NODES[b]);
            if (d < dist[m] - 1e-9) {
                dist[m] = d;
                pai[m] = n;
            }
        }
    }
    return {
        dist,
        pai
    };
})();
function streetUp(n) {
    const out = [];
    for(; n !== -1; n = streetTree.pai[n])out.push(n);
    return out.reverse();
}
const lotPaths = new Map();
function lotPath(id) {
    if (lotPaths.has(id)) return lotPaths.get(id);
    const l = cityLot(id), d = CITY_PLAN.portas[id - 1];
    if (!l || !d) return [];
    const [e, u, v, pu, pv] = d, [a, b] = STREET_EDGES[e], p = [
        u,
        v,
        l.h
    ];
    const custo = (n)=>streetTree.dist[n] + streetLength(STREET_NODES[n], p), fim = custo(a) <= custo(b) ? a : b;
    const out = [
        ...streetUp(fim).map((n)=>STREET_NODES[n]),
        p,
        [
            pu,
            pv,
            l.h
        ]
    ];
    lotPaths.set(id, out);
    return out;
}
const gatePath = ()=>streetUp(CITY_PLAN.saida).map((n)=>STREET_NODES[n]);
let roadCache = {
    key: '',
    net: null
};
function castleRoads(s) {
    const ocupados = (s.layout || []).map((p, i)=>i && i !== 12 && p > 0 && parcelActive(s, i) ? [
            i,
            p
        ] : null).filter(Boolean), key = JSON.stringify(ocupados);
    if (roadCache.key === key) return roadCache.net;
    const net = {
        key,
        routes: new Map(ocupados.map(([i, p])=>[
                i,
                lotPath(p)
            ])),
        gate: gatePath()
    };
    roadCache = {
        key,
        net
    };
    return net;
}
const flags = [
    'Âmbar',
    'Ébano',
    'Granito',
    'Aurora',
    'Safira',
    'Cedro',
    'Argila',
    'Marfim'
];
function fiefName(p) {
    return 'Forte de ' + flags[terrainHash(p[0], p[1]) % flags.length];
}
function estates() {
    return {
        lands: [],
        treaty: null,
        tributes: zero(),
        honor: 0,
        requests: [],
        notices: [],
        taken: 0
    };
}
function owner(w, p) {
    return governors(w).find((b)=>b.estates.lands.some((d)=>same(d.p, p)));
}
function fortGuard(w, p) {
    let d = owner(w, p)?.estates.lands.find((v)=>same(v.p, p));
    const regiao = regionInfo(p).guarda;
    let a = guard(p).map((v)=>Math.round(v * regiao));
    if (d) a[0] += d.rank * 6;
    return a;
}
function territoryLimit(b) {
    return 1 + Math.floor((b.levels[0] - 1) / 4) + Math.floor((b.levels[14] || 0) / 5);
}
function fortifyCost(f) {
    return [
        480,
        0,
        360,
        120
    ].map((v)=>Math.round(v * (1 + .4 * (tile(f.p).l - 1)) * (f.rank + 1) ** 1.4));
}
function fortYield(d) {
    let l = tile(d.p).l + d.rank;
    return [
        80,
        60,
        40,
        20
    ].map((n)=>n * l);
}
function taxes(b, t, legacy = false) {
    let total = b.estates.tributes.slice();
    for (let d of b.estates.lands)fortYield(d).forEach((v, k)=>total[k] += Math.min(Math.max(0, t - d.since), legacy ? Infinity : ECONOMY.fortHours * 3600000) * v);
    return total;
}
function accrue(b, t) {
    b.estates.tributes = taxes(b, t);
    for (let d of b.estates.lands)d.since = t;
}
function inform(b, t, kind, p) {
    b.estates.notices.unshift({
        t,
        kind,
        p
    });
    b.estates.notices.length = Math.min(25, b.estates.notices.length);
    b.v++;
}
function pact(a, b, t) {
    if (a.naps?.includes(b.region.clan)) return true;
    let x = a.estates.treaty;
    return x && same(x.p, b.base) && x.until > t;
}
function protectedFort(w, b, p) {
    let d = owner(w, p);
    return !!d && (b === d || allied(b, d) || pact(b, d, w.t));
}
function annex(w, b, j) {
    check(tile(j.p).k === 5 && !capitalDistrict(j.p), 'IMPERIAL_SHIELD');
    if (b.estates.lands.length >= territoryLimit(b)) return false;
    let old = owner(w, j.p);
    if (old) {
        accrue(old, w.t);
        old.estates.lands = old.estates.lands.filter((d)=>!same(d.p, j.p));
        inform(old, w.t, 'Perda de território', j.p);
    }
    b.estates.lands.push({
        p: j.p.slice(),
        since: w.t,
        rank: 0
    });
    b.estates.taken++;
    j.conquest = true;
    inform(b, w.t, 'Conquista', j.p);
    return true;
}
function askHelp(w, b) {
    if (b.region.clan < 0) return;
    let e = b.estates;
    e.requests = e.requests.filter((m)=>m.end > b.t);
    if (e.requests.length || b.r[0] > cap(b) * 0.95) return;
    e.requests.push({
        id: ++b.id,
        end: b.t + 600000
    });
}
function frontierOrder(w, b, type, i, p, n) {
    let e = b.estates, d = town(w, p);
    switch(type){
        case 'tax':
            {
                accrue(b, b.t);
                let due = e.tributes.map((v)=>Math.floor(v / 3600000));
                check(sum(due) > 0, 'EMPTY');
                due.forEach((v, i)=>e.tributes[i] -= v * 3600000);
                credit(b, due, 'Renda dos territórios');
                break;
            }
        case 'fortify':
            {
                let f = e.lands.find((f)=>same(f.p, p));
                check(f && f.rank < 3);
                spend(b, fortifyCost(f), 'Fortificação');
                accrue(b, b.t);
                f.rank++;
                break;
            }
        case 'offer':
            {
                check(n === 0 || n === 1, 'INVALID');
                answerOffer(w, b, p, n === 1);
                break;
            }
        case 'pact':
            {
                check(d && d !== b && !d.human && !allied(b, d) && b.levels[14] > 0, 'REQUIREMENT');
                check(![
                    d,
                    b
                ].some((x)=>x.estates.treaty?.until > w.t), 'TREATY');
                check(![
                    d,
                    b
                ].some((x)=>x.jobs.some((j)=>hostile(j.action) && j.kind === 'out' && same(j.p, x === b ? d.base : b.base))), 'TREATY');
                const terms = pactTerms(w, b, d);
                check(!terms.motivo, 'PACT_REFUSED');
                spend(b, terms.cost, 'Tratado');
                let until = w.t + 1800000 * b.levels[14];
                b.estates.treaty = {
                    p: d.base,
                    until
                };
                d.estates.treaty = {
                    p: b.base,
                    until
                };
                inform(d, w.t, 'Tratado de paz', b.base);
                break;
            }
        case 'supply':
            {
                check(d && d !== b && allied(b, d) && d.estates.requests.some((x)=>x.id === i && x.end > w.t), 'EXPIRED');
                let cost = [
                    60,
                    40,
                    0,
                    0
                ];
                spend(b, cost, 'Ajuda diplomática');
                credit(d, cost, 'Suprimentos aliados');
                d.estates.requests = d.estates.requests.filter((x)=>x.id !== i);
                e.honor++;
                b.boost = Math.min(itemLimit, b.boost + 1);
                d.v++;
                break;
            }
        default:
            throw Error('INVALID');
    }
}
function validEstate(b) {
    const e = b.estates, n = (x)=>Number.isSafeInteger(x) && x >= 0, point = (p)=>Array.isArray(p) && p.length === 2 && p.every((v)=>n(v) && v < size);
    return !!e && n(e.honor) && n(e.taken) && Array.isArray(e.tributes) && e.tributes.length === 4 && e.tributes.every(n) && Array.isArray(e.lands) && e.lands.every((d)=>point(d.p) && tile(d.p).k === 5 && n(d.since) && n(d.rank) && d.rank <= 3) && Array.isArray(e.requests) && e.requests.every((m)=>n(m.end) && n(m.id)) && Array.isArray(e.notices) && e.notices.every((m)=>point(m.p) && n(m.t) && typeof m.kind === 'string') && (!e.treaty || point(e.treaty.p) && n(e.treaty.until));
}
const clans = [
    'Lobos do Norte',
    'Sóis do Vale'
], day = 86400000;
function district(t) {
    return {
        xp: zero(),
        talents: zero(),
        gear: zero(),
        loan: 0,
        reserved: 0,
        shield: t + day,
        breach: 0,
        peace: 0,
        clan: -1,
        joined: 0,
        points: [
            0,
            0
        ],
        tech: [
            [
                0,
                0
            ],
            [
                0,
                0
            ]
        ],
        given: 0,
        gift: 0,
        wins: 0,
        raids: 0,
        support: 0,
        dispatches: 0
    };
}
function migrate(w) {
    if (w?.schema === 1 && Array.isArray(w.bots)) {
        for (let [i, b] of [
            w,
            ...w.bots
        ].entries()){
            if (b.schema !== 1) throw Error('SAVE');
            b.cup = season(b.start + Math.floor((b.t - b.start) / cycle) * cycle);
            if (b.t - b.cup.start >= finalBell) b.cup.done = true;
            b.region = district(b.start);
            b.schema = 2;
            if (i) {
                b.region.clan = (i - 1) % 2;
                b.region.shield = 0;
            }
        }
    }
    if (w?.schema === 2 && Array.isArray(w.bots)) {
        for (let b of [
            w,
            ...w.bots
        ]){
            if (b.schema !== 2 || b.levels.length !== 14) throw Error('SAVE');
            b.human = false;
            b.levels.push(0, 0);
            b.estates = estates();
            b.schema = 3;
        }
    }
    if (w && Array.isArray(w.bots)) {
        const missing = w.court === undefined;
        const novos = w.seat === undefined;
        [
            w,
            ...w.bots
        ].forEach((b, i)=>{
            if (b.seat === undefined) b.seat = i - 1;
        });
        if (novos && w.levels[0] <= RULES.teleporte.inicialCasteloMax && w.inventory && !w.inventory.tpStart) w.inventory.tpStart = 1;
        for (const b of [
            w,
            ...w.bots
        ]){
            migrateGear(b);
            for (const k of [
                'levels',
                'demolitionPeaks'
            ])if (Array.isArray(b[k])) while(b[k].length < names.length)b[k].push(0);
            if (Array.isArray(b.layout)) while(b.layout.length < names.length)b.layout.push(null);
            if (b.foodCarry === undefined) b.foodCarry = 0;
            if (b.branch === undefined) b.branch = [
                0,
                0,
                0
            ];
            if (b.traps === undefined) b.traps = 0;
            if (b.tier === undefined) b.tier = [
                1,
                1,
                1,
                1
            ];
            if (b.held === undefined) b.held = [];
            if (Array.isArray(b.held)) while(b.held.length < names.length)b.held.push(0);
            if (b.economyRevision === 1) b.economyRevision = 2;
        }
        for (const b of [
            w,
            ...w.bots
        ]){
            if (b.cup && b.cup.lastDispatch === undefined) b.cup.lastDispatch = Array(13).fill(0);
            if (b.cup && b.cup.events === undefined) b.cup.events = [];
            if (b.imperialHistory === undefined) {
                b.imperialHistory = [];
                if (b === w && b.cup?.done) archiveCup(w);
            }
            if (b.court === undefined) b.court = courtState();
            if (b.royalRole === undefined) b.royalRole = -1;
            while(Array.isArray(b.tech) && b.tech.length < research.length)b.tech.push(0);
            if (b.stockCarry === undefined && Array.isArray(b.stock)) {
                b.stockCarry = b.stock.map((v)=>Math.round((v - Math.floor(v)) * 10));
                b.stock = b.stock.map((v, i)=>Math.floor(v) + Math.floor(b.stockCarry[i] / 10));
                b.stockCarry = b.stockCarry.map((v)=>v % 10);
            }
            if (b.inventory === undefined) b.inventory = {};
            if (b.audit === undefined) b.audit = [];
            if (b.dailyNext === undefined) b.dailyNext = b.t + day;
            if (b.dailyStep === undefined) b.dailyStep = 0;
            if (b.strategy === undefined) b.strategy = strategyState(b.t);
            if (b.activity === undefined) b.activity = activityState(b.t, b.levels[0]);
            else migrateActivity(b);
            if (b.lordXP === undefined) b.lordXP = legacyLordXP(b);
            if (b.lordClaimed === undefined) b.lordClaimed = 0;
            migrateCityLayout(b);
            ensureBeacon(b);
            if (b.region && b.region.tech === undefined) b.region.tech = [
                [
                    0,
                    0
                ],
                [
                    0,
                    0
                ]
            ];
            if (b.region && b.region.given === undefined) b.region.given = 0;
        }
        if (w.region) {
            ensureAlliances(w);
            syncAlliance(w);
        }
        if (w.mapRevision === undefined) migrateRealmCoordinates(w);
        else if (w.mapRevision === 2) ampliarReino(w);
        for (const b of [
            w,
            ...w.bots
        ])if (b.economyRevision === undefined) {
            b.estates.tributes = taxes(b, b.t, true);
            for (const f of b.estates.lands)f.since = b.t;
            b.economyRevision = ECONOMY.revision;
            if (w.pioneer && b !== w && !b.human) b.pioneer = true;
        }
        if (missing && w.cup.done && w.cup.winner >= 0) crownCourt(w, w.cup.winner);
        fichaPessoal(w);
        if (Array.isArray(w.post)) {
            for (const m of w.post)if (m && [
                'Lady Helena',
                'Mestre Edmund',
                'Lord Varrick'
            ].includes(m.de)) m.de = 'Sir Aldric';
        }
    }
    return w;
}
function fichaPessoal(s) {
    if (s.story === undefined && Array.isArray(s.levels) && Array.isArray(s.jobs) && Array.isArray(s.ledger)) s.story = storyFrom(s);
    storyMigrate(s);
    if (s.perfil === undefined && s.story) s.perfil = perfilNew();
    vipMigrar(s);
    if (s.vip === undefined && s.story) vipIniciar(s);
    if (s.vip && !s.vip.pacote && s.story && (s.story.tutorial !== 'ativo' || s.story.premio)) vipConceder(s);
}
function migrateRealmCoordinates(w) {
    const all = governors(w), relocated = new Map(), reserved = new Set();
    const oldCoord = (p)=>Array.isArray(p) && p.length === 2 && p.every((n)=>Number.isInteger(n) && n >= 0 && n < 128);
    if (!all.every((b)=>oldCoord(b.base))) throw Error('SAVE');
    const moved = (p)=>{
        if (!oldCoord(p)) throw Error('SAVE');
        return legacyPoint(p);
    };
    for (const b of all)for (const f of b.estates.lands)reserved.add(String(moved(f.p)));
    for (const b of all)for (const f of b.estates.lands){
        const q = moved(f.p);
        if (tile(q).k === 5) continue;
        const level = 1 + terrainHash(...q) % 5;
        let replacement = null;
        for(let r = 1; r <= 80 && !replacement; r++){
            const candidates = [];
            for(let x = q[0] - r; x <= q[0] + r; x++)for(let y = q[1] - r; y <= q[1] + r; y++){
                if (Math.max(Math.abs(x - q[0]), Math.abs(y - q[1])) !== r) continue;
                const p = [
                    x,
                    y
                ], t = tile(p);
                if (t.k === 5 && t.l === level && !reserved.has(String(p))) candidates.push(p);
            }
            candidates.sort((a, b)=>distance(a, q) - distance(b, q) || a[0] - b[0] || a[1] - b[1]);
            replacement = candidates[0];
        }
        if (!replacement) throw Error('SAVE');
        relocated.set(String(f.p), replacement);
        reserved.add(String(replacement));
    }
    const location = (p)=>relocated.get(String(p)) || moved(p);
    for (const b of all){
        if (b.mapRevision !== undefined) throw Error('SAVE');
        b.base = moved(b.base);
        const oldFortNotices = [];
        for (const f of b.estates.lands){
            const old = f.p;
            f.p = location(old);
            if (relocated.has(String(old))) oldFortNotices.push(f.p);
        }
        if (b.estates.treaty) b.estates.treaty.p = moved(b.estates.treaty.p);
        b.estates.notices.forEach((n)=>n.p = location(n.p));
        for (const p of oldFortNotices)inform(b, b.t, 'Fortaleza realocada pela expansão imperial', p);
        b.fav = b.fav.map((p)=>same(p, [
                64,
                64
            ]) ? capital.slice() : location(p)).filter((p, i, a)=>a.findIndex((o)=>same(o, p)) === i);
        const used = {};
        for (const [key, t] of Object.entries(b.used)){
            const p = location(key.split(',').map(Number));
            if (!capitalDistrict(p)) used[String(p)] = t;
        }
        b.used = used;
        for (const j of [
            ...b.jobs,
            ...b.mail
        ]){
            if (j.partner) j.partner = moved(j.partner);
            if (j.previous) j.previous = String(moved(j.previous.split(',').map(Number)));
            if (j.p) {
                j.p = j.action === 'capital' ? capital.slice() : location(j.p);
                if (j.route) j.route = route(j.p, b.base);
            }
        }
        b.mapRevision = mapRevision;
        b.v++;
    }
}
function ampliarReino(w) {
    const chaves = new Set([
        'p',
        'base',
        'partner',
        'host'
    ]), listas = new Set([
        'stops',
        'fav'
    ]), par = (v)=>Array.isArray(v) && v.length === 2 && v.every((n)=>Number.isInteger(n) && n >= 0 && n < 512);
    const anda = (v)=>[
            v[0] + mapaDesloca,
            v[1] + mapaDesloca
        ], texto = (v)=>typeof v === 'string' && /^\d+,\d+$/.test(v) ? String(anda(v.split(',').map(Number))) : v;
    const passa = (o)=>{
        if (!o || typeof o !== 'object') return;
        for (const k of Object.keys(o)){
            const v = o[k];
            if (chaves.has(k) && par(v)) o[k] = anda(v);
            else if (listas.has(k) && Array.isArray(v)) o[k] = v.map((q)=>par(q) ? anda(q) : q);
            else if (k === 'previous') o[k] = texto(v);
            else if (k === 'ruins' && Array.isArray(v)) o[k] = v.map(texto);
            else if ((k === 'used' || k === 'veins') && v && typeof v === 'object') o[k] = Object.fromEntries(Object.entries(v).map(([q, n])=>[
                    texto(q),
                    n
                ]));
            else passa(v);
        }
    };
    if (!governors(w).every((b)=>b.mapRevision === 2 && par(b.base))) throw Error('SAVE');
    passa(w);
    if (w.cacadas) {
        w.cacadas.vagas = {};
        for (const c of w.cacadas.chefes || [])if (!cacaTerreno(c.p)) {
            const p = chefeLugar(w, c.e, chefeCiclo(c.e, w.t), c.prov || 0);
            if (!p) continue;
            c.p = p;
            for (const b of governors(w))for (const j of b.jobs)if (j.alvo?.id === c.id) j.p = p.slice();
        }
    }
    for (const b of governors(w)){
        for (const j of [
            ...b.jobs,
            ...b.mail
        ])if (j.route && Array.isArray(j.p)) j.route = route(j.p, j.route.stops?.[0] || b.base);
        b.mapRevision = mapRevision;
        b.v++;
    }
}
function route(p, base = home) {
    const len = distance(p, base), terreno = [
        0,
        2,
        3
    ].includes(tile(p).k) ? 1.18 : 1;
    return {
        stops: [
            base.slice(),
            p.slice()
        ],
        weight: [
            len * RULES.rota.pesoPorCasa * terreno
        ],
        len
    };
}
function travel(p, a, base = home) {
    return Math.max(1, Math.ceil(sum(route(p, base).weight) / Math.min(...a.map((n, i)=>n ? stats[i][3] : 2))));
}
function town(w, p) {
    return [
        w,
        ...w.bots
    ].find((b)=>same(p, b.base));
}
let peerName = '';
function lord(p, w) {
    const dono = w && town(w, p);
    if (dono) return lordOf(dono);
    if (peerName && same(p, seats[0])) return peerName;
    return same(p, home) ? peerName === 'Valedouro' ? 'Altamar' : 'Valedouro' : rivals[seats.findIndex((a)=>same(a, p))] + ' · IA';
}
function allied(a, b) {
    return a.region.clan >= 0 && a.region.clan === b.region.clan;
}
const PVP = Object.freeze({
    ...RULES.protecao,
    ...RULES.ia
});
function raidTruce(s, b, venceu, tropas, saque) {
    if (!venceu) return PVP.treguaDefesaMs;
    const antes = Array.isArray(b.region.raided) ? b.region.raided.filter((t)=>t > s.t - PVP.janelaDerrotasMs) : [];
    b.region.raided = [
        ...antes,
        s.t
    ].slice(-PVP.treguaDerrotaMs.length);
    const pesada = tropas >= PVP.perdaPesadaTropas || saque >= PVP.perdaPesadaSaque;
    return PVP.treguaDerrotaMs[Math.min(PVP.treguaDerrotaMs.length - 1, Math.max(antes.length, pesada ? 1 : 0))];
}
const lootFactor = (a, d)=>{
    const r = PVP.saqueDiferenca, dif = a.levels[0] - d.levels[0] - r.livre;
    return dif > 0 ? Math.max(r.minimo, 1 - dif * r.porNivel) : 1;
};
const newcomer = (d, t)=>d.levels[0] < PVP.casteloMinimo && !(d.region.hostil > t - PVP.agressaoMs);
const hostile = (a)=>a === 'raid' || a === 'wrally';
let presentAt = 0;
const raidableBy = (w, b, d)=>!newcomer(d, w.t) && !(d === w && presentAt && w.t - presentAt > PVP.ausenteMs) && !w.bots.some((x)=>x !== b && x.jobs.some((j)=>j.kind === 'out' && hostile(j.action) && same(j.p, d.base)));
function safeUntil(b) {
    return Math.max(b.region.shield, b.region.peace);
}
function reserve(b) {
    return Math.round(protectedAt(b.levels[4]) * (1 + 0.05 * (b.tech?.[8] || 0)));
}
function hpWall(b) {
    return Math.max(0, 100 * b.levels[12] - b.region.breach);
}
function marcaCerco(b, caiu) {
    b.region.golpe = b.t;
    if (caiu) b.region.queda = b.t;
    delete b.region.reparo;
}
const cercoGrau = (b)=>{
    if (b.region.marca !== undefined) return b.region.marca;
    const teto = 100 * b.levels[12], d = teto ? b.region.breach / teto : 0, arde = b.region.queda && b.t - b.region.queda < RULES.cerco.fogoMs;
    return d >= .62 ? 3 : d >= .28 || arde && d > 0 ? 2 : d >= .08 || arde ? 1 : 0;
};
function muroPronto(b) {
    b.region.reparo = b.t;
    delete b.region.queda;
}
function wallBonus(b) {
    return Math.ceil(hpWall(b) / 40);
}
function freeBeds(b) {
    return Math.max(0, beds(b) - b.region.reserved - sum(b.hurt) - sum(b.jobs.flatMap((j)=>j.wounds || (j.kind === 'heal' ? j.a : []))));
}
function harm(b, a, left) {
    let free = freeBeds(b), w = zero(), loss = zero();
    for(let i = 0; i < 4; i++){
        let n = a[i] - left[i];
        w[i] = Math.min(free, Math.ceil(RULES.combate.ferirFracao * n));
        free -= w[i];
        loss[i] = n - w[i];
        b.dead[i] += loss[i];
    }
    return {
        w,
        loss
    };
}
function spend(b, d, cause) {
    check(d.every((v, i)=>b.r[i] >= v), 'INSUFFICIENT_RESOURCES');
    book(b, d.map((v)=>-v), cause);
}
function repairCost(b) {
    let n = b.region.breach;
    return [
        Math.ceil(n / 2),
        0,
        Math.ceil(n / 3),
        0
    ];
}
function clanLevel(w, c) {
    return c < 0 ? 0 : Math.min(5, Math.floor(allyPoints(w, c, 0) / 4));
}
const ALLY_RANKS = [
    [
        'Recruta',
        0
    ],
    [
        'Membro',
        5
    ],
    [
        'Veterano',
        15
    ],
    [
        'Oficial',
        40
    ]
];
const ALLY_SUPPORT = [
    10,
    10,
    15,
    20
];
const ALLY_TECH = [
    [
        'Rotas de abastecimento',
        'tempo de marcha',
        -3
    ],
    [
        'Doutrina de guerra',
        'ataque e defesa',
        1
    ],
    [
        'Colheita comum',
        'produção',
        2
    ]
];
function allyRank(s) {
    const g = s.region.given || 0;
    return ALLY_RANKS.reduce((r, [, n], k)=>g >= n ? k : r, 0);
}
function allyPoints(w, c, k) {
    return c < 0 ? 0 : w.alliances ? w.alliances.list[c]?.points[k] || 0 : k === 0 ? w.region.points[c] || 0 : w.region.tech?.[c]?.[k - 1] || 0;
}
function allyLevel(w, c, k) {
    return c < 0 ? 0 : Math.min(5, Math.floor(allyPoints(w, c, k) / 4));
}
function syncAlliance(w) {
    for (const b of [
        w,
        ...w.bots
    ]){
        b.ally = [
            allyLevel(w, b.region.clan, 1),
            allyLevel(w, b.region.clan, 2)
        ];
        const naps = Object.entries(w.alliances?.list[b.region.clan]?.diplomacy || {}).filter(([, v])=>v === 1).map(([id])=>+id);
        if (naps.length) b.naps = naps;
        else delete b.naps;
        const wars = Object.entries(w.alliances?.list[b.region.clan]?.diplomacy || {}).filter(([, v])=>v === 2).map(([id])=>+id);
        if (wars.length) b.wars = wars;
        else delete b.wars;
    }
}
const helpSeconds = (s)=>60 + Math.max(0, s.levels[14] - 1) * 30 + 15 * allyRank(s);
function regionOrder(s, type, i, w) {
    let r = s.region, c = r.clan;
    switch(type){
        case 'talent':
            check(Number.isInteger(i) && i >= 0 && i < 3 && r.talents[i] < talentLimit(s) && r.xp[i] >= talentXP(1 + r.talents[i]));
            r.talents[i]++;
            break;
        case 'repair':
            check(r.breach > 0);
            spend(s, repairCost(s), 'Reparo');
            r.breach = 0;
            muroPronto(s);
            break;
        case 'give':
            syncStrategy(s);
            check(c >= 0 && s.t >= r.gift && s.strategy.donations < 6, 'REQUIREMENT');
            check(s.strategy.merit < maxMerit, 'STORE_LIMIT');
            spend(s, donationCost(s), 'Contribuição');
            check(i === undefined || [
                0,
                1,
                2
            ].includes(i), 'INVALID');
            addMerit(s, Math.round(donationMerit(s) * (1 + .1 * allyRank(s))));
            {
                const a = ensureAlliances(w).alliances.list[c], k = i || 0;
                check(a, 'INVALID');
                a.points[k] = Math.min(20, a.points[k] + 1);
            }
            s.strategy.donations++;
            r.given = (r.given || 0) + 1;
            syncAlliance(w);
            r.gift = s.t + 900000;
            break;
        case 'help':
            {
                let j = s.jobs.find((m)=>m.id === i);
                check(c >= 0 && j && !j.p && !j.helped && j.end > s.t);
                j.helped = true;
                j.end -= Math.min(helpSeconds(s) * 1000, Math.ceil((j.end - s.t) * 0.2));
                advance(s, s.t, w);
                break;
            }
        case 'support':
            {
                check(c >= 0 && s.t >= r.support && !stationed(w, s).length);
                let bot = w.bots.filter((b)=>b !== s && !b.human && allied(s, b) && b.army[0] >= ALLY_SUPPORT[allyRank(s)] + 5 && !b.jobs.some((j)=>j.p)).sort((a, b)=>distance(a.base, s.base) - distance(b.base, s.base))[0];
                check(bot, 'NO_ALLY');
                advance(bot, s.t, w);
                act(bot, 'march', {
                    p: s.base,
                    a: [
                        ALLY_SUPPORT[allyRank(s)],
                        0,
                        0,
                        0
                    ],
                    action: 'assist'
                }, w);
                r.support = s.t + 1800000;
                break;
            }
        default:
            throw Error('INVALID');
    }
}
function stationed(w, s) {
    return [
        w,
        ...w.bots
    ].flatMap((b)=>b.jobs.filter((j)=>same(j.p, s.base) && j.action === 'assist' && j.kind !== 'back').map((j)=>({
                b,
                j
            })));
}
function cityArrival(w, s, j) {
    let b = town(w, j.p), ms = travelDuration(j);
    j.original = j.a.slice();
    j.loot = zero();
    j.wounds = zero();
    j.loss = zero();
    if (j.action === 'assist' && b && allied(b, s)) {
        j.kind = 'hold';
        j.duration = ms;
        j.start = s.t;
        j.end = s.t + (s === w || s.human ? RULES.alianca.reforcoMs : 600000);
        s.jobs.push(j);
        return;
    }
    if (!b || j.action === 'assist' || j.action === 'raid' && (allied(s, b) || pact(s, b, s.t) || safeUntil(b) > s.t || newcomer(b, s.t))) {
        back(s, j, ms);
        report(s, j, 'Destino protegido · retirada');
        return;
    }
    const aux = stationed(w, b).filter((x)=>x.j.kind === 'hold'), defenders = [
        b.army.slice(),
        ...aux.map((x)=>x.j.a.slice())
    ];
    j.guard = [
        0,
        1,
        2,
        3
    ].map((u)=>defenders.reduce((n, a)=>n + a[u], 0));
    j.fort = hpWall(b);
    j.protected = reserve(b);
    if (j.action === 'scout') {
        j.intel = spyReport(w, s, b);
        if (!s.human && s !== w) s.spy = {
            p: b.base.slice(),
            t: s.t,
            guard: j.guard.slice(),
            fort: j.fort,
            intel: structuredClone(j.intel),
            done: false
        };
        if (s === w && !b.human) shiftStanding(b, w.t, -5);
        if ((b === w || b.human) && b.levels[13] >= 2) b.mail.unshift({
            title: 'Espião avistado',
            id: j.id,
            t: b.t,
            p: s.base.slice(),
            who: lordOf(s),
            a: [
                1,
                0,
                0,
                0
            ],
            q: j.q,
            action: 'scout',
            defending: true,
            sighted: true,
            start: j.start,
            end: b.t,
            kind: 'back'
        });
        back(s, j, ms);
        report(s, j, 'Espionagem concluída');
        return;
    }
    let wall = wallBonus(b), bonus = attackSkill(s, j), defense = defenseSkill(b, s.t);
    let result = fight(j.a, j.guard, bonus, wall, defense, j.formation || 0, b.strategy.formation, combatKit(s), combatKit(b), b.traps);
    b.traps -= result.trapped;
    j.battle = {
        ...result,
        bonus,
        wall,
        defense,
        rules: 2,
        versao: RULES_VERSION
    };
    bump(s, 'abates', sum(j.guard) - sum(result.enemy));
    bump(s, 'guerra', sum(j.a));
    if (result.win) bump(s, 'vitorias', 1);
    bump(b, 'abates', sum(j.a) - sum(result.left));
    honrar(w, s, b, sum(j.guard) - sum(result.enemy));
    honrar(w, b, s, sum(j.a) - sum(result.left));
    let dmg = harm(s, j.a, result.left);
    j.loss = dmg.loss;
    j.wounds = dmg.w;
    j.a = result.left;
    let left = result.enemy.slice();
    if (aux.length) {
        const theirs = shareLosses(defenders, result.enemy);
        left = theirs[0];
        aux.forEach((x, i)=>{
            const d = harm(x.b, x.j.a, theirs[i + 1]);
            x.j.a = theirs[i + 1];
            d.w.forEach((v, k)=>x.j.wounds[k] += v);
            d.loss.forEach((v, k)=>x.j.loss[k] += v);
        });
        j.supportLoss = sum(j.guard) - sum(defenders[0]) - theirs.slice(1).reduce((n, a)=>n + sum(a), 0);
    }
    let defender = b.army.slice(), d = harm(b, defender, left);
    b.army = left;
    if (j.action === 'raid') {
        if (s === w && !b.human) {
            shiftStanding(b, w.t, -25);
            addClash(b, w.t, result.win ? 'Você saqueou este reino' : 'Seu ataque foi repelido');
        }
        if (b === w && !s.human) addClash(s, w.t, result.win ? 'Este reino saqueou você' : 'Você repeliu o ataque deste reino');
    }
    if (!b.human && j.action === 'raid') b.grudge = {
        p: s.base.slice(),
        until: s.t + GRUDGE_MS
    };
    d.w.forEach((v, k)=>b.hurt[k] += v);
    j.damage = Math.min(hpWall(b), Math.ceil(sum(j.original) / 2) + 15 * j.original[3]);
    b.region.breach += j.damage;
    marcaCerco(b, result.win);
    let fracaoSaque = 0;
    if (result.win) {
        s.region.wins++;
        let room = Math.floor(cargo(s, j) * lootFactor(s, b));
        const estoque = sum(b.r);
        j.loot = b.r.map((n)=>{
            let v = Math.min(Math.max(0, n - reserve(b)), room);
            room -= v;
            return v;
        });
        spend(b, j.loot, 'Saque por ' + lordOf(s));
        fracaoSaque = estoque ? sum(j.loot) / estoque : 0;
        if (!s.human && s !== w) spurn(s, b.base, s.t, PVP.saciadoMs);
    } else b.region.wins++;
    if (!b.jobs.some((k)=>k.q === officers[2])) b.region.xp[2] += 10;
    const antesDaLuta = sum(defender);
    b.region.peace = Math.max(b.region.peace, s.t + raidTruce(s, b, result.win, antesDaLuta - sum(b.army) >= PVP.perdaPesadaMinimo ? 1 - sum(b.army) / antesDaLuta : 0, fracaoSaque));
    b.v++;
    back(s, j, ms);
    report(s, j, result.win ? 'Cidade vencida' : 'Ataque repelido');
    report(b, {
        ...j,
        p: s.base.slice(),
        who: lordOf(s),
        who: lordOf(s),
        original: defender,
        a: left,
        guard: j.original,
        wounds: d.w,
        loss: d.loss,
        defending: true
    }, result.win ? 'Cidade saqueada' : 'Defesa vitoriosa');
}
function ensureBeacon(b) {
    if (b.levels[13] || b.jobs.some((j)=>j.kind === 'build' && j.i === 13)) return false;
    if (b.layout) {
        const p = suggestParcel(b, 13);
        if (p === null) throw Error('SAVE');
        b.layout[13] = p;
    }
    b.levels[13] = 1;
    b.v++;
    return true;
}
const beaconMilestones = [
    [
        1,
        'Aviso de ataque e contagem regressiva'
    ],
    [
        2,
        'Identidade do invasor'
    ],
    [
        3,
        'Coordenadas de origem'
    ],
    [
        4,
        'Estimativa de tropas'
    ],
    [
        6,
        'Número exato de tropas'
    ],
    [
        8,
        'Composição por classe'
    ],
    [
        12,
        'Formação de combate'
    ],
    [
        16,
        'Comandante da marcha'
    ],
    [
        20,
        'Bônus ofensivo'
    ],
    [
        24,
        'Duração total da marcha'
    ],
    [
        28,
        'Estimativa de dano ao muro'
    ],
    [
        32,
        'Nível do castelo inimigo'
    ],
    [
        36,
        'Aliança do invasor'
    ],
    [
        40,
        'Poder ofensivo estimado e avaliação do risco'
    ]
];
function incomingRaids(state) {
    return state.bots.flatMap((b)=>b.jobs.filter((j)=>j.kind === 'out' && hostile(j.action) && same(j.p, state.base) && j.end > state.t).map((j)=>({
                b,
                j,
                key: b.base.join(',') + ':' + (j.id ?? j.start)
            }))).sort((a, b)=>a.j.end - b.j.end);
}
function spyLevel(spy, target) {
    const d = (spy.levels[13] || 1) - (target.levels[13] || 1);
    return d >= 0 ? 3 : d >= -4 ? 2 : 1;
}
function spyReport(w, spy, b) {
    const nivel = spyLevel(spy, b), r = {
        nivel,
        castle: b.levels[0],
        formation: b.strategy.formation,
        loot: b.r.map((v)=>Math.max(0, v - reserve(b)))
    };
    if (nivel >= 2) {
        r.traps = b.traps;
        r.perfil = personalityOf(w, b)?.nome || '';
    }
    if (nivel >= 3) {
        r.tiers = combatKit(b);
        r.defense = Math.round(defenseSkill(b) * 1000) / 1000;
    }
    return r;
}
function beaconIntel(defender, b, j) {
    const l = defender.levels[13] || 1, amount = sum(j.a || zero()), result = {
        eta: j.end,
        level: l
    };
    if (l >= 2) result.name = b.cityName || lordOf(b);
    if (l >= 3) result.origin = b.base.slice();
    if (l >= 4 && l < 6) {
        const range = Math.max(10, Math.ceil(amount * .2 / 10) * 10);
        result.range = [
            Math.max(1, Math.floor(amount / range) * range),
            Math.floor(amount / range) * range + range
        ];
    }
    if (l >= 6) result.total = amount;
    if (l >= 8) result.classes = (j.a || zero()).slice();
    if (l >= 12) result.formation = formations[j.formation || 0]?.name || formations[0].name;
    if (l >= 16) result.commander = officers.includes(j.q) ? j.q : 'Não identificado';
    if (l >= 20 && b.tech && b.region?.talents) result.bonus = Math.round(attackSkill(b, j) * 100);
    if (l >= 24) result.duration = Math.ceil(travelDuration(j) / 1000);
    if (l >= 28) result.wallRisk = Math.min(hpWall(defender), Math.ceil(amount / 2) + 15 * (j.a?.[3] || 0));
    if (l >= 32) result.castle = b.levels[0];
    if (l >= 36) result.clan = b.region.clan;
    if (l >= 40 && b.tech && b.region?.talents) {
        result.offense = Math.round((j.a || zero()).reduce((n, v, i)=>n + v * stats[i][0] * kitPower(combatKit(b), i, 0), 0) * (1 + attackSkill(b, j)));
        const defense = defender.army.reduce((n, v, i)=>n + v * stats[i][1] * kitPower(combatKit(defender), i, 1), 0) * (1 + defenseSkill(defender)) + hpWall(defender);
        result.risk = result.offense > defense * 1.5 ? 'Alto' : result.offense > defense * .8 ? 'Moderado' : 'Baixo';
    }
    return result;
}
function botWar(w, b, i) {
    let phase = Math.floor((w.t - w.start) / 900000);
    if (b.region.breach && repairCost(b).every((v, k)=>b.r[k] >= v)) act(b, 'repair', {}, w);
    if (phase > 0 && slotDue(phase, 4, i % 4) && b.region.clan >= 0 && b.strategy.donations < 6 && b.strategy.merit < maxMerit && donationCost(b).every((v, k)=>b.r[k] >= v * 3) && allyPoints(w, b.region.clan, i % 3) < 20 && b.region.gift <= w.t) act(b, 'give', {
        i: i % 3
    }, w);
    if (i % 4 < 2 || phase < 2 || b.army[0] < 25 || !b.levels[3] || recovering(b)) return false;
    const spy = b.spy && !b.spy.done && w.t - b.spy.t < SPY_FRESH_MS + (turnSpan - 1) * RULES.mundo.turnoMs ? b.spy : null;
    if (!spy && !slotDue(phase, 8, (8 - i % 8) % 8)) return false;
    let cities = [
        w,
        ...w.bots
    ].filter((d)=>d !== b && !pact(b, d, w.t) && !allied(b, d) && (b.levels[0] < 5 || d.levels[0] >= b.levels[0] - PVP.diferencaCastelo) && raidableBy(w, b, d) && safeUntil(d) <= w.t && distance(d.base, b.base) < PVP.alcance);
    if (!spy) cities = cities.filter((d)=>!spurned(b, d, w.t));
    if (!spy) {
        if (!cities.length) return false;
        const alvo = botTarget(w, b, i, cities);
        act(b, 'march', {
            p: alvo.base,
            a: [
                1,
                0,
                0,
                0
            ],
            action: 'scout'
        }, w);
        return true;
    }
    spy.done = true;
    const target = cities.find((d)=>same(d.base, spy.p));
    if (!target) return false;
    if (!raidAssessment(w, b, i, spy).vale) {
        spurn(b, spy.p, w.t);
        return false;
    }
    act(b, 'march', {
        p: target.base,
        a: b.levels[0] < 5 ? [
            Math.min(40, Math.floor(b.army[0] * 0.6)),
            0,
            0,
            0
        ] : botMarchArmy(b, RAID_SHARE),
        formation: b.levels[0] < 5 ? 0 : activeFormation(botMarchArmy(b, RAID_SHARE), 1),
        action: 'raid',
        confirm: true
    }, w);
    return true;
}
const officers = [
    'Lia',
    'Breno',
    'Íris'
], specialty = [
    'Ataque',
    'Coleta',
    'Defesa'
], gear = [
    'Espada da Aurora',
    'Arco do Explorador',
    'Armadura do Vale'
];
function skill(b, index) {
    return 0.05 + 0.025 * Math.min(4, b.region.talents[index]) + 0.0125 * Math.max(0, b.region.talents[index] - 4);
}
function defenseSkill(b, at) {
    return modifierSum(b, 'defesa', {
        at
    });
}
function attackSkill(b, j) {
    return modifierSum(b, 'ataque', j);
}
function cargo(b, j) {
    return Math.floor(modifierApply(b, 'carga', loadArmy(j.a), j));
}
function reservePartner(w, b) {
    check(b.region.clan >= 0 && b.levels[0] >= 2, 'REQUIREMENT');
    let friend = w.bots.filter((m)=>m !== b && !m.human && allied(m, b) && m.army[0] >= 15 && !m.region.loan && !m.jobs.some((j)=>j.p)).sort((a, c)=>distance(a.base, b.base) - distance(c.base, b.base))[0];
    check(friend, 'NO_ALLY');
    return friend;
}
function jointFight(w, b, j) {
    let ally = town(w, j.partner), all = j.a.slice();
    all[0] += j.assist;
    let bonus = attackSkill(b, j), wall = tile(j.p).k === 5 ? 5 : 0, result = fight(all, j.guard, bonus, wall, 0, j.formation || 0, 0, combatKit(b));
    j.battle = {
        ...result,
        bonus,
        wall,
        rules: 2
    };
    let theirs = Math.min(j.assist, Math.round(result.left[0] * j.assist / all[0])), ours = result.left.slice();
    ours[0] -= theirs;
    let myLoss = harm(b, j.a, ours), theirLoss = harm(ally, [
        j.assist,
        0,
        0,
        0
    ], [
        theirs,
        0,
        0,
        0
    ]);
    j.loss = myLoss.loss;
    j.wounds = myLoss.w;
    j.a = ours;
    j.fallen = j.assist - theirs;
    j.assist = theirs;
    j.allyWound = theirLoss.w[0];
    ally.region.loan = theirs + j.allyWound;
    ally.region.reserved = j.allyWound;
    if (!result.win) return 'Mobilização repelida';
    let room = cargo(b, j), other = theirs * stats[0][4], share = 10 / (sum(j.original) + 10), l = tile(j.p).l;
    j.allyLoot = zero();
    j.loot = [
        130,
        80,
        45,
        15
    ].map((n, i)=>{
        let total = Math.min(n * l, room + other), v = Math.max(total - room, Math.min(other, Math.floor(total * share)));
        j.allyLoot[i] = v;
        other -= v;
        room -= total - v;
        return total - v;
    });
    w.used[String(j.p)] = w.t + 300000;
    return 'Vitória conjunta';
}
function restorePartner(w, j) {
    let ally = town(w, j.partner);
    ally.army[0] += j.assist;
    ally.hurt[0] += j.allyWound || 0;
    ally.region.loan = 0;
    ally.region.reserved = 0;
    if (j.allyLoot) credit(ally, j.allyLoot, 'Mobilização');
    ally.v++;
}
const ALLY_STANCES = [
    'Neutra',
    'Pacto de não agressão',
    'Guerra declarada'
];
const members = (w, id)=>[
        w,
        ...w.bots
    ].map((b, k)=>b.region.clan === id ? k : -1).filter((k)=>k >= 0);
const memberCity = (w, k)=>k === 0 ? w : w.bots[k - 1];
const memberIndex = (w, s)=>s === w ? 0 : w.bots.indexOf(s) + 1;
const allianceOf = (w, id)=>id >= 0 ? w.alliances?.list[id] : undefined;
const allianceName = (w, id)=>id < 0 ? 'Sem aliança' : allianceOf(w, id)?.name ?? clans[id] ?? 'Aliança';
const allyRole = (a, k)=>!a ? 0 : a.leader === k ? 2 : a.officers.includes(k) ? 1 : 0;
const newAlliance = (id, name, tag, leader, t, open, points = [
    0,
    0,
    0
])=>({
        id,
        name,
        tag,
        open,
        created: t,
        leader,
        officers: [],
        requests: [],
        invites: [],
        diplomacy: {},
        history: [],
        points
    });
function ensureAlliances(w) {
    if (w.alliances || !Array.isArray(w.bots)) return w;
    const list = {};
    for (const id of [
        0,
        1
    ]){
        const m = members(w, id), leader = m.find((k)=>k > 0) ?? m[0] ?? -1;
        list[id] = newAlliance(id, clans[id], [
            'LOB',
            'SOL'
        ][id], leader, w.start, true, [
            w.region.points[id] || 0,
            w.region.tech?.[id]?.[0] || 0,
            w.region.tech?.[id]?.[1] || 0
        ]);
    }
    w.alliances = {
        next: 2,
        list
    };
    syncAlliance(w);
    return w;
}
function chronicle(w, a, text) {
    a.history.unshift({
        t: w.t,
        text
    });
    a.history.length = Math.min(a.history.length, RULES.alianca.historico);
}
const rulerName = (w, k)=>k === 0 ? w.perfil?.nome || w.cityName || 'Seu governante' : w.bots[k - 1].perfil?.nome || lordOf(w.bots[k - 1]).split(' ·')[0];
function moveBlock(w, s) {
    if (s.jobs.some((j)=>j.p)) return 'Recolha as marchas antes.';
    if (stationed(w, s).length) return 'Há reforços aliados na cidade.';
    if (s.t < s.region.joined) return 'Aguarde para trocar de aliança.';
    return '';
}
function enterAlliance(w, s, a) {
    const k = memberIndex(w, s);
    s.region.clan = a.id;
    s.region.joined = s.t + RULES.alianca.trocaMs;
    for (const x of Object.values(w.alliances.list)){
        x.requests = x.requests.filter((q)=>q !== k);
        x.invites = x.invites.filter((q)=>q !== k);
    }
    if (a.leader < 0) a.leader = k;
    chronicle(w, a, rulerName(w, k) + ' entrou na aliança');
    syncAlliance(w);
}
function exitAlliance(w, k, text) {
    const b = memberCity(w, k), a = allianceOf(w, b.region.clan);
    b.region.clan = -1;
    b.region.joined = b.t + RULES.alianca.trocaMs;
    if (a) {
        a.officers = a.officers.filter((o)=>o !== k);
        chronicle(w, a, rulerName(w, k) + ' ' + text);
        const rest = members(w, a.id);
        if (!rest.length) {
            delete w.alliances.list[a.id];
            for (const x of Object.values(w.alliances.list)){
                delete x.diplomacy[a.id];
                dropOffers(x, a.id);
            }
        } else if (a.leader === k) {
            a.leader = a.officers.find((o)=>rest.includes(o)) ?? rest[0];
            a.officers = a.officers.filter((o)=>o !== a.leader);
            chronicle(w, a, rulerName(w, a.leader) + ' assumiu a liderança');
        }
    }
    syncAlliance(w);
}
const dropOffers = (a, id)=>{
    if (a.pactOffers) {
        a.pactOffers = a.pactOffers.filter((x)=>x !== id);
        if (!a.pactOffers.length) delete a.pactOffers;
    }
};
const validAllianceName = (n)=>typeof n === 'string' && /^[\p{L}\p{N}][\p{L}\p{N} '-]{2,23}$/u.test(n) && !/\s\s|\s$/.test(n);
const validAllianceTag = (n)=>typeof n === 'string' && /^[\p{Lu}\p{N}]{2,4}$/u.test(n);
function createBlock(w, s) {
    const c = RULES.alianca;
    if (s.region.clan >= 0) return 'Saia da aliança atual antes.';
    if (s.levels[0] < c.criarCastelo) return 'Castelo ' + c.criarCastelo + ' necessário.';
    if (!s.levels[14]) return 'Construa a Embaixada.';
    return moveBlock(w, s);
}
function allianceOrder(w, s, type, d) {
    ensureAlliances(w);
    const c = RULES.alianca, me = memberIndex(w, s), mine = allianceOf(w, s.region.clan), role = allyRole(mine, me);
    const target = ()=>{
        const a = allianceOf(w, d.n ?? d.i);
        check(a, 'INVALID');
        return a;
    };
    const other = ()=>{
        check(Number.isSafeInteger(d.i) && d.i >= 0 && d.i <= w.bots.length && d.i !== me, 'INVALID');
        return d.i;
    };
    const full = (a)=>members(w, a.id).length >= c.maxMembros;
    switch(type){
        case 'allyCreate':
            {
                check(!createBlock(w, s), 'REQUIREMENT');
                check(validAllianceName(d.name) && validAllianceTag(d.tag), 'INVALID');
                const all = Object.values(w.alliances.list);
                check(!all.some((a)=>a.name.toLocaleLowerCase('pt-BR') === d.name.toLocaleLowerCase('pt-BR') || a.tag === d.tag), 'NAME_TAKEN');
                spend(s, payable(s, c.custo), 'Fundação de aliança');
                const a = newAlliance(w.alliances.next++, d.name, d.tag, me, s.t, false);
                w.alliances.list[a.id] = a;
                enterAlliance(w, s, a);
                break;
            }
        case 'join':
        case 'allyRequest':
            {
                const a = target();
                check(a.id !== s.region.clan && !full(a), 'REQUIREMENT');
                if (a.open || a.invites.includes(me)) {
                    check(!moveBlock(w, s), 'REQUIREMENT');
                    if (mine) exitAlliance(w, me, 'deixou a aliança');
                    enterAlliance(w, s, a);
                } else {
                    check(type !== 'join' && !a.requests.includes(me) && a.requests.length < c.maxMembros, 'REQUIREMENT');
                    a.requests.push(me);
                    chronicle(w, a, rulerName(w, me) + ' pediu para entrar');
                }
                break;
            }
        case 'allyWithdraw':
            {
                const a = target();
                check(a.requests.includes(me), 'REQUIREMENT');
                a.requests = a.requests.filter((k)=>k !== me);
                break;
            }
        case 'allyLeave':
            {
                check(mine && !moveBlock(w, s), 'REQUIREMENT');
                exitAlliance(w, me, 'deixou a aliança');
                break;
            }
        case 'allyAccept':
        case 'allyReject':
            {
                const k = other();
                check(mine && role > 0 && mine.requests.includes(k), 'REQUIREMENT');
                mine.requests = mine.requests.filter((q)=>q !== k);
                if (type === 'allyReject') break;
                const b = memberCity(w, k);
                check(!full(mine) && !moveBlock(w, b), 'REQUIREMENT');
                if (b.region.clan >= 0) exitAlliance(w, k, 'deixou a aliança');
                enterAlliance(w, b, mine);
                break;
            }
        case 'allyInvite':
            {
                const k = other(), b = memberCity(w, k);
                check(mine && role > 0 && b.region.clan !== mine.id && !mine.invites.includes(k) && !full(mine), 'REQUIREMENT');
                mine.invites.push(k);
                chronicle(w, mine, rulerName(w, k) + ' foi convidado');
                break;
            }
        case 'allyAnswer':
            {
                const a = target();
                check(a.invites.includes(me), 'REQUIREMENT');
                if (!d.accept) {
                    a.invites = a.invites.filter((k)=>k !== me);
                    break;
                }
                check(!full(a) && !moveBlock(w, s), 'REQUIREMENT');
                if (mine) exitAlliance(w, me, 'deixou a aliança');
                enterAlliance(w, s, a);
                break;
            }
        case 'allyKick':
            {
                const k = other(), b = memberCity(w, k);
                check(mine && b.region.clan === mine.id && role > allyRole(mine, k), 'REQUIREMENT');
                check(!b.jobs.some((j)=>j.p) && !stationed(w, b).length, 'REQUIREMENT');
                exitAlliance(w, k, 'foi removido');
                break;
            }
        case 'allyRole':
            {
                const k = other();
                check(mine && role === 2 && memberCity(w, k).region.clan === mine.id, 'REQUIREMENT');
                const officer = mine.officers.includes(k);
                if (officer) mine.officers = mine.officers.filter((o)=>o !== k);
                else {
                    check(mine.officers.length < c.maxOficiais, 'REQUIREMENT');
                    mine.officers.push(k);
                }
                chronicle(w, mine, rulerName(w, k) + (officer ? ' deixou de ser oficial' : ' virou oficial'));
                break;
            }
        case 'allyTransfer':
            {
                const k = other();
                check(mine && role === 2 && memberCity(w, k).region.clan === mine.id, 'REQUIREMENT');
                mine.officers = mine.officers.filter((o)=>o !== k);
                mine.officers.push(me);
                mine.leader = k;
                mine.officers = mine.officers.slice(-c.maxOficiais);
                chronicle(w, mine, rulerName(w, k) + ' recebeu a liderança');
                break;
            }
        case 'allyOpen':
            {
                check(mine && role === 2, 'REQUIREMENT');
                mine.open = !mine.open;
                break;
            }
        case 'allyDiplomacy':
            {
                const a = target();
                check(mine && role > 0 && a.id !== mine.id && [
                    0,
                    1,
                    2
                ].includes(d.stance), 'REQUIREMENT');
                if (d.stance === 1 && !mine.pactOffers?.includes(a.id)) {
                    check(mine.diplomacy[a.id] !== 1 && !a.pactOffers?.includes(mine.id), 'REQUIREMENT');
                    a.pactOffers = [
                        ...a.pactOffers || [],
                        mine.id
                    ];
                    chronicle(w, mine, 'Pacto proposto · ' + a.name);
                    chronicle(w, a, 'Proposta de pacto · ' + mine.name);
                    break;
                }
                dropOffers(mine, a.id);
                dropOffers(a, mine.id);
                if (d.stance) {
                    mine.diplomacy[a.id] = d.stance;
                    a.diplomacy[mine.id] = d.stance;
                } else {
                    delete mine.diplomacy[a.id];
                    delete a.diplomacy[mine.id];
                }
                chronicle(w, mine, ALLY_STANCES[d.stance] + ' · ' + a.name);
                chronicle(w, a, ALLY_STANCES[d.stance] + ' · ' + mine.name);
                syncAlliance(w);
                break;
            }
        default:
            check(false, 'INVALID');
    }
}
function botAlliance(w, b, i) {
    const a = allianceOf(w, b.region.clan), k = i + 1;
    if (a && allyRole(a, k) > 0) for (const q of a.requests.slice()){
        const cand = memberCity(w, q), type = cand.levels[0] >= 2 && members(w, a.id).length < RULES.alianca.maxMembros ? 'allyAccept' : 'allyReject';
        if (type === 'allyAccept' && moveBlock(w, cand)) continue;
        try {
            allianceOrder(w, b, type, {
                i: q
            });
        } catch  {}
    }
    if (allyRole(a, k) === 2) {
        const paz = [
            'Mercador',
            'Guardião'
        ].includes(personalityAt(i).nome);
        for (const id of (a.pactOffers || []).slice())if (paz && w.alliances.list[id]) try {
            allianceOrder(w, b, 'allyDiplomacy', {
                n: id,
                stance: 1
            });
        } catch  {}
        else dropOffers(a, id);
        return;
    }
    for (const x of Object.values(w.alliances.list))if (x.invites.includes(k)) {
        const aceita = b.region.clan < 0 || personalityAt(i).nome === 'Mercador' || personalityAt(i).nome === 'Guardião';
        if (!aceita || !moveBlock(w, b)) try {
            allianceOrder(w, b, 'allyAnswer', {
                n: x.id,
                accept: aceita ? 1 : 0
            });
        } catch  {}
    }
}
function allianceRanking(w, power) {
    return Object.values(w.alliances?.list || {}).map((a)=>{
        const m = members(w, a.id);
        return {
            id: a.id,
            name: a.name,
            tag: a.tag,
            members: m.length,
            power: m.reduce((n, k)=>n + power(memberCity(w, k)), 0)
        };
    }).sort((x, y)=>y.power - x.power || x.id - y.id);
}
function validAlliances(w) {
    if (!w.alliances) return true;
    const { next, list } = w.alliances, nat = (n)=>Number.isSafeInteger(n) && n >= 0, count = w.bots.length + 1, member = (k)=>nat(k) && k < count;
    if (!nat(next) || !list || typeof list !== 'object') return false;
    for (const [key, a] of Object.entries(list)){
        if (String(a.id) !== key || a.id >= next || typeof a.name !== 'string' || typeof a.tag !== 'string') return false;
        if (a.leader === -1 ? members(w, a.id).length > 0 : !member(a.leader) || memberCity(w, a.leader).region.clan !== a.id) return false;
        if (![
            a.officers,
            a.requests,
            a.invites
        ].every((l)=>Array.isArray(l) && l.every(member))) return false;
        if (!Array.isArray(a.history) || !Array.isArray(a.points) || a.points.length !== 3 || !a.points.every((v)=>nat(v) && v <= 20)) return false;
        if (a.pactOffers !== undefined && !(Array.isArray(a.pactOffers) && a.pactOffers.every((o)=>list[o]))) return false;
        if (!a.diplomacy || Object.entries(a.diplomacy).some(([o, v])=>!list[o] || ![
                1,
                2
            ].includes(v))) return false;
    }
    return [
        w,
        ...w.bots
    ].every((b)=>b.region.clan === -1 || !!list[b.region.clan]);
}
const cycle = 3600000, registration = 900000, finalBell = 2700000;
const prize = [
    400,
    400,
    220,
    100
];
const capitalAttempts = 3, capitalCooldown = 90000, imperialHistoryLimit = 8;
const imperialEventTypes = [
    'dispatch',
    'occupy',
    'defend',
    'repel',
    'withdraw',
    'recall',
    'crown'
];
function cupAttempts(c, i) {
    return c.attempts.filter((n)=>n === i).length;
}
const capitalPosts = [
    'Trono',
    'Torre Norte',
    'Torre Sul'
];
const towerState = ()=>[
        {
            owner: -1,
            since: 0
        },
        {
            owner: -1,
            since: 0
        }
    ];
const postOwner = (c, post)=>post ? c.towers?.[post - 1]?.owner ?? -1 : c.owner;
function setPostOwner(w, post, owner) {
    const c = w.cup;
    if (!post) {
        c.owner = owner;
        c.since = w.t;
    } else {
        c.towers ??= towerState();
        c.towers[post - 1] = {
            owner,
            since: w.t
        };
    }
}
const garrisonJobs = (w, post)=>governors(w).flatMap((b, i)=>b.jobs.filter((j)=>j.action === 'capital' && j.kind === 'hold' && (j.post || 0) === post).map((j)=>({
                b,
                j,
                i
            }))).sort((x, y)=>Number(y.i === postOwner(w.cup, post)) - Number(x.i === postOwner(w.cup, post)));
const towerCount = (w, b)=>[
        1,
        2
    ].filter((p)=>{
        const o = postOwner(w.cup, p);
        return o >= 0 && (governors(w)[o] === b || allied(b, governors(w)[o]));
    }).length;
const running = (w, since)=>Math.max(0, Math.min(w.t, w.cup.start + finalBell) - since);
function cupScore(w, i) {
    const c = w.cup;
    return c.totals[i] + (c.owner === i ? running(w, c.since) : 0) + (c.towers || []).reduce((n, t)=>n + (t.owner === i ? Math.floor(running(w, t.since) * RULES.capital.pontosTorre) : 0), 0);
}
function championFatigue(w, i) {
    let seguidas = 0;
    for (const r of w.imperialHistory){
        if (r.start === w.cup.start) continue;
        if (r.winner !== i) break;
        seguidas++;
    }
    return Math.max(RULES.capital.fadigaMinima, 1 - RULES.capital.fadigaPorCoroa * seguidas);
}
function cupEvent(w, type, actor, other = -1, post = 0) {
    w.cup.events.push({
        type,
        actor,
        other,
        t: w.t,
        ...post ? {
            post
        } : {}
    });
    w.cup.events = w.cup.events.slice(-40);
    w.v++;
}
function seasonSummary(w) {
    const c = w.cup;
    return {
        start: c.start,
        winner: c.winner,
        entries: c.entries.slice(),
        totals: c.totals.slice()
    };
}
function archiveCup(w) {
    if (!w.imperialHistory.some((r)=>r.start === w.cup.start)) {
        w.imperialHistory.unshift(seasonSummary(w));
        w.imperialHistory = w.imperialHistory.slice(0, imperialHistoryLimit);
    }
}
function cupStatus(w, b, seconds = 0, post = 0) {
    const c = w.cup, i = position(w, b), elapsed = clockCapital(w);
    if (i < 0 || elapsed < registration || elapsed >= finalBell || c.done) return 'closed';
    if (!c.entries.includes(i)) return 'unregistered';
    if (b.jobs.some((j)=>(j.action === 'capital' || j.capital) && j.p)) return 'busy';
    if (cupAttempts(c, i) >= capitalAttempts) return 'limit';
    if (c.lastDispatch[i] && w.t < c.lastDispatch[i] + capitalCooldown) return 'cooldown';
    const owner = postOwner(c, post), amigo = owner >= 0 && allied(b, governors(w)[owner]);
    if (owner === i) return 'ally';
    if (elapsed + seconds * 1000 >= finalBell) return 'late';
    return amigo ? 'reinforce' : 'ready';
}
function launchCapital(w, b) {
    const i = position(w, b);
    w.cup.attempts.push(i);
    w.cup.lastDispatch[i] = w.t;
    cupEvent(w, 'dispatch', i);
}
function withdrawCapital(w, b) {
    const c = w.cup, i = position(w, b), j = b.jobs.find((j)=>j.action === 'capital' && j.kind === 'hold');
    check(i >= 0 && j && !c.done && clockCapital(w) < finalBell, 'CUP');
    const post = j.post || 0;
    tally(w);
    b.jobs.splice(b.jobs.indexOf(j), 1);
    if (postOwner(c, post) === i) setPostOwner(w, post, garrisonJobs(w, post)[0]?.i ?? -1);
    back(b, j, j.duration);
    report(b, j, 'Capital · retirada estratégica');
    cupEvent(w, 'withdraw', i);
}
function season(start) {
    return {
        start,
        entries: [],
        attempts: [],
        lastDispatch: Array(13).fill(0),
        events: [],
        totals: Array(13).fill(0),
        since: 0,
        owner: -1,
        towers: towerState(),
        winner: -1,
        done: false
    };
}
function governors(w) {
    return [
        w,
        ...w.bots
    ];
}
function position(w, b) {
    return governors(w).indexOf(b);
}
function clockCapital(w) {
    return w.t - w.cup.start;
}
function capitalWarOpen(w) {
    const e = clockCapital(w);
    return !w.cup.done && e >= registration && e < finalBell;
}
function signup(w, b) {
    let i = position(w, b), c = w.cup;
    check(i >= 0 && clockCapital(w) < registration && !c.entries.includes(i));
    c.entries.push(i);
    w.v++;
}
function canContend(w, b, seconds, post = 0) {
    return [
        'ready',
        'reinforce'
    ].includes(cupStatus(w, b, seconds, post));
}
function tally(w) {
    let c = w.cup;
    if (c.owner >= 0) c.totals[c.owner] += running(w, c.since);
    c.since = w.t;
    for (const t of c.towers || []){
        if (t.owner >= 0) c.totals[t.owner] += Math.floor(running(w, t.since) * RULES.capital.pontosTorre);
        t.since = w.t;
    }
}
function settleCup(w) {
    let c = w.cup;
    if (c.done) return;
    tally(w);
    c.done = true;
    c.owner = -1;
    for (const t of c.towers || [])t.owner = -1;
    let best = 0;
    for (let id of c.entries){
        const pontos = Math.floor(c.totals[id] * championFatigue(w, id));
        if (pontos > best) {
            best = pontos;
            c.winner = id;
        }
    }
    if (c.winner >= 0) {
        let champion = governors(w)[c.winner];
        credit(champion, prize, 'Coroa de Valedouro');
        champion.boost = Math.min(itemLimit, champion.boost + 2);
        champion.v++;
        crownCourt(w, c.winner);
    }
    archiveCup(w);
    if (c.winner >= 0) cupEvent(w, 'crown', c.winner);
    w.v++;
}
function contest(w, b, j, escort = []) {
    const c = w.cup, i = position(w, b), post = j.post || 0, ms = travelDuration(j);
    const atk = [
        {
            b,
            j
        },
        ...escort
    ];
    for (const x of atk){
        x.j.original = x.j.original && x.j !== j ? x.j.original : x.j.a.slice();
        x.j.loot = zero();
        x.j.wounds = zero();
        x.j.loss = zero();
    }
    const dur = (x)=>x.j === j ? ms : x.j.duration;
    const retreat = (title)=>{
        for (const x of atk){
            delete x.j.capital;
            delete x.j.rally;
            delete x.j.host;
            x.j.action = 'capital';
            back(x.b, x.j, dur(x));
            report(x.b, x.j, title);
        }
    };
    const settle = (support)=>{
        for (const x of atk){
            const h = x.j;
            delete h.rally;
            delete h.host;
            delete h.rallyHost;
            delete h.capital;
            Object.assign(h, {
                action: 'capital',
                kind: 'hold',
                post,
                support: support || x.j !== j,
                p: capital.slice(),
                start: w.t,
                end: c.start + finalBell,
                duration: dur(x),
                release: c.start + finalBell + dur(x)
            });
            if (!x.b.jobs.includes(h)) x.b.jobs.push(h);
        }
    };
    for (const x of escort)if (x.b.jobs.includes(x.j)) x.b.jobs.splice(x.b.jobs.indexOf(x.j), 1);
    if (c.done) {
        retreat('Capital encerrada · retirada');
        return;
    }
    tally(w);
    let owner = postOwner(c, post), holder = governors(w)[owner];
    if (holder && allied(b, holder)) {
        settle(true);
        report(b, j, capitalPosts[post] + ' reforçado');
        w.v++;
        return;
    }
    if (holder && owner !== i) {
        const def = garrisonJobs(w, post);
        const soma = (list)=>[
                0,
                1,
                2,
                3
            ].map((u)=>list.reduce((n, x)=>n + x.j.a[u], 0));
        const total = soma(atk), guard = soma(def);
        for (const x of atk)x.j.guard = guard.slice();
        const h = def[0].j;
        let bonus = attackSkill(b, j) + (post ? 0 : RULES.capital.bonusTorre * towerCount(w, b)), defense = defenseSkill(holder, b.t), result = fight(total, guard, bonus, 0, defense, j.formation || 0, h.formation || 0, rallyKit(atk), rallyKit(def));
        const mine = shareLosses(atk.map((x)=>x.j.a), result.left), theirs = shareLosses(def.map((x)=>x.j.a), result.enemy);
        honrar(w, b, holder, sum(guard) - sum(result.enemy));
        honrar(w, holder, b, sum(total) - sum(result.left));
        atk.forEach((x, k)=>{
            const d = harm(x.b, x.j.a, mine[k]);
            x.j.a = mine[k];
            x.j.wounds = d.w;
            x.j.loss = d.loss;
            x.j.battle = {
                ...result,
                bonus,
                defense,
                wall: 0,
                rules: 2
            };
        });
        def.forEach((x, k)=>{
            const d = harm(x.b, x.j.a, theirs[k]);
            x.j.a = theirs[k];
            x.j.wounds = (x.j.wounds || zero()).map((v, u)=>v + d.w[u]);
            x.j.loss = (x.j.loss || zero()).map((v, u)=>v + d.loss[u]);
            x.b.v++;
        });
        for (const x of def)if (!sum(x.j.a)) {
            x.b.jobs.splice(x.b.jobs.indexOf(x.j), 1);
            back(x.b, x.j, x.j.duration);
            report(x.b, x.j, 'Capital perdida');
        } else report(x.b, x.j, 'Posição defendida');
        const vivos = garrisonJobs(w, post);
        if (vivos.length) {
            setPostOwner(w, post, vivos.some((x)=>x.i === owner) ? owner : vivos[0].i);
            cupEvent(w, 'defend', owner, i, post);
            cupEvent(w, 'repel', i, owner, post);
            retreat('Investida repelida');
            return;
        }
        setPostOwner(w, post, -1);
        if (!result.win) {
            cupEvent(w, 'repel', i, owner, post);
            retreat('Investida repelida');
            return;
        }
    }
    setPostOwner(w, post, i);
    w.v++;
    settle(false);
    for (const x of atk)report(x.b, x.j, capitalPosts[post] + (post ? ' tomada' : ' ocupado'));
    cupEvent(w, 'occupy', i, holder && owner !== i ? owner : -1, post);
}
function botCup(w, b, i) {
    const turno = Math.floor(w.cup.start / cycle);
    if ((i + turno) % 3) return false;
    if (clockCapital(w) < registration) {
        if (!w.cup.entries.includes(i + 1)) signup(w, b);
        return false;
    }
    if (recovering(b) || sum(b.army) < armyGoal(b, i) * .8) return false;
    const forca = 35 + b.levels[0] * 8 + hash(i, turno, 7) % (b.levels[0] * 4 + 1);
    let a = [
        Math.min(forca, Math.floor(b.army[0] * 0.55), marchSize(b)),
        0,
        0,
        0
    ];
    if (a[0] < 10) return false;
    const preferido = [
        0,
        0,
        1,
        2
    ][hash(i, turno, 3) % 4], sec = marchSeconds(w, b, capital, a);
    const post = [
        preferido,
        0,
        1,
        2
    ].find((p)=>canContend(w, b, sec, p));
    if (post === undefined) return false;
    act(b, 'march', {
        action: 'capital',
        p: capital,
        a,
        post
    }, w);
    return true;
}
function wakeCup(w, limit) {
    if (!w.cup.done) return w.cup.start + finalBell;
    return w.cup.start + cycle <= limit ? w.cup.start + cycle : Infinity;
}
const royalRoles = [
    {
        name: 'Rei',
        bonus: '+5% ataque e defesa'
    },
    {
        name: 'Ministro de viagens',
        bonus: '−10% tempo de marcha'
    },
    {
        name: 'Comandante militar',
        bonus: '−10% tempo de treinamento'
    },
    {
        name: 'Mestre das Obras',
        bonus: '−10% tempo de construção'
    },
    {
        name: 'Ministro de pesquisas',
        bonus: '−10% tempo de pesquisa'
    },
    {
        name: 'Ministro de recursos',
        bonus: '+10% capacidade de carga'
    },
    {
        name: 'Ministro da defesa',
        bonus: '+5% defesa'
    }
];
function courtState() {
    return {
        holders: Array(royalRoles.length).fill(-1),
        influence: Array(13).fill(0),
        crownedAt: 0
    };
}
function royalInfluence(b, held = 0) {
    return Math.min(Number.MAX_SAFE_INTEGER, power(b) + 100 * b.region.wins + 250 * b.estates.lands.length + 2 * Math.floor(held / 1000));
}
function royalTie(w, i) {
    return 1 + seatOf(governors(w)[i]);
}
function courtRank(w) {
    return w.court.influence.map((v, i)=>({
            i,
            v
        })).sort((a, b)=>b.v - a.v || royalTie(w, a.i) - royalTie(w, b.i)).map((x)=>x.i);
}
function courtCandidates(w) {
    return courtRank(w).filter((i)=>i !== w.court.holders[0]).slice(0, 8);
}
function syncCourt(w) {
    governors(w).forEach((b, i)=>{
        let role = w.court.holders.indexOf(i);
        if (b.royalRole !== role) {
            b.royalRole = role;
            b.v++;
        }
    });
}
function crownCourt(w, winner) {
    w.court = {
        holders: [
            winner,
            ...Array(6).fill(-1)
        ],
        influence: governors(w).map((b, i)=>royalInfluence(b, w.cup.totals[i])),
        crownedAt: w.t
    };
    w.court.holders = [
        winner,
        ...courtCandidates(w).slice(0, 6)
    ];
    syncCourt(w);
}
function royalActive(s) {
    const phase = (s.t - s.start) % cycle;
    return phase < registration || phase >= finalBell;
}
function royalTime(s, kind, sec) {
    return modifierTime(s, kind, sec);
}
function royalAttack(s) {
    return royalActive(s) && s.royalRole === 0 ? .05 : 0;
}
function royalDefense(s) {
    return royalActive(s) && [
        0,
        6
    ].includes(s.royalRole) ? .05 : 0;
}
function royalCargo(s) {
    return royalActive(s) && s.royalRole === 5 ? 1.1 : 1;
}
function marchSeconds(w, b, p, a) {
    return royalTime(b, 'march', Math.ceil(travel(p, a, b.base) * (1 - clanLevel(w, b.region.clan) * .03) / (1 + .03 * logisticsExtra(b.tech[0]))));
}
function royalCanAppoint(w, actor, role) {
    const h = w.court.holders;
    return Number.isInteger(role) && role > 0 && role < h.length && royalActive(w) && (actor === h[0] || role > 1 && actor === h[1]) && actor >= 0;
}
function royalOrder(w, b, role, p, n) {
    let actor = position(w, b), h = w.court.holders;
    check(royalCanAppoint(w, actor, role), 'ROYAL');
    if (n === -1) h[role] = -1;
    else {
        check(Array.isArray(p), 'ROYAL');
        let target = position(w, town(w, p)), previous = h.indexOf(target);
        check(courtCandidates(w).includes(target) && (previous !== 1 || actor === h[0]), 'ROYAL');
        if (previous > 0) h[previous] = -1;
        h[role] = target;
    }
    syncCourt(w);
    w.v++;
}
function validCourt(s, bot) {
    const c = s.court, nat = (n)=>Number.isSafeInteger(n) && n >= 0;
    if (!c || !Array.isArray(c.holders) || c.holders.length !== royalRoles.length || !c.holders.every((n)=>Number.isInteger(n) && n >= -1 && n < 13) || !Array.isArray(c.influence) || c.influence.length !== 13 || !c.influence.every(nat) || !nat(c.crownedAt) || c.crownedAt > s.t || !Number.isInteger(s.royalRole) || s.royalRole < -1 || s.royalRole >= royalRoles.length) return false;
    const taken = c.holders.filter((n)=>n >= 0);
    if (new Set(taken).size !== taken.length || c.holders[0] < 0 && taken.length) return false;
    if (!bot && !governors(s).every((b, i)=>b.royalRole === c.holders.indexOf(i))) return false;
    if (!bot && c.holders[0] >= 0 && !c.holders.slice(1).every((i)=>i < 0 || courtCandidates(s).includes(i))) return false;
    return true;
}
function validImperial(s) {
    const c = s.cup, nat = (n)=>Number.isSafeInteger(n) && n >= 0, id = (n)=>Number.isInteger(n) && n >= 0 && n < 13;
    if (!Array.isArray(c.lastDispatch) || c.lastDispatch.length !== 13 || !c.lastDispatch.every((n)=>nat(n) && n <= s.t) || !Array.isArray(c.events) || c.events.length > 40 || !c.events.every((e)=>e && imperialEventTypes.includes(e.type) && id(e.actor) && (id(e.other) || e.other === -1) && nat(e.t) && e.t >= c.start && e.t <= s.t && (e.post === undefined || e.post === 1 || e.post === 2)) || !Array.isArray(s.imperialHistory) || s.imperialHistory.length > imperialHistoryLimit) return false;
    if (new Set(c.entries).size !== c.entries.length || !c.entries.every(id) || !c.attempts.every((i)=>id(i) && c.entries.includes(i)) || c.entries.some((i)=>cupAttempts(c, i) > capitalAttempts)) return false;
    return new Set(s.imperialHistory.map((h)=>h.start)).size === s.imperialHistory.length && s.imperialHistory.every((h)=>h && nat(h.start) && h.start <= s.t && (id(h.winner) || h.winner === -1) && Array.isArray(h.entries) && new Set(h.entries).size === h.entries.length && h.entries.every(id) && Array.isArray(h.totals) && h.totals.length === 13 && h.totals.every(nat));
}
const itemCatalog = [
    {
        id: 'wood100',
        name: 'Madeira · 100',
        category: 'Recursos',
        description: 'Receba 100 unidades de madeira.',
        kind: 'resource',
        target: 0,
        amount: 100
    },
    {
        id: 'wood500',
        name: 'Madeira · 500',
        category: 'Recursos',
        description: 'Receba 500 unidades de madeira.',
        kind: 'resource',
        target: 0,
        amount: 500,
        rarity: 'uncommon'
    },
    {
        id: 'food100',
        name: 'Comida · 100',
        category: 'Recursos',
        description: 'Receba 100 unidades de comida.',
        kind: 'resource',
        target: 1,
        amount: 100
    },
    {
        id: 'food500',
        name: 'Comida · 500',
        category: 'Recursos',
        description: 'Receba 500 unidades de comida.',
        kind: 'resource',
        target: 1,
        amount: 500,
        rarity: 'uncommon'
    },
    {
        id: 'stone50',
        name: 'Pedra · 50',
        category: 'Recursos',
        description: 'Receba 50 unidades de pedra.',
        kind: 'resource',
        target: 2,
        amount: 50
    },
    {
        id: 'stone250',
        name: 'Pedra · 250',
        category: 'Recursos',
        description: 'Receba 250 unidades de pedra.',
        kind: 'resource',
        target: 2,
        amount: 250,
        rarity: 'uncommon'
    },
    {
        id: 'iron25',
        name: 'Ferro · 25',
        category: 'Recursos',
        description: 'Receba 25 unidades de ferro.',
        kind: 'resource',
        target: 3,
        amount: 25
    },
    {
        id: 'iron125',
        name: 'Ferro · 125',
        category: 'Recursos',
        description: 'Receba 125 unidades de ferro.',
        kind: 'resource',
        target: 3,
        amount: 125,
        rarity: 'uncommon'
    },
    {
        id: 'speed30',
        name: 'Aceleração · 30 s',
        category: 'Aceleradores',
        description: 'Reduz em 30 segundos uma fila de construção, pesquisa, treinamento ou cura.',
        kind: 'speed',
        amount: 30
    },
    {
        id: 'speed300',
        name: 'Aceleração · 5 min',
        category: 'Aceleradores',
        description: 'Reduz em 5 minutos uma fila de construção, pesquisa, treinamento ou cura.',
        kind: 'speed',
        amount: 300,
        rarity: 'uncommon'
    },
    {
        id: 'speed3600',
        name: 'Aceleração · 1 h',
        category: 'Aceleradores',
        description: 'Reduz em 1 hora uma fila de construção, pesquisa, treinamento ou cura.',
        kind: 'speed',
        amount: 3600,
        rarity: 'rare'
    },
    {
        id: 'build900',
        name: 'Aceleração de construção · 15 min',
        category: 'Aceleradores',
        description: 'Reduz em 15 minutos o tempo restante de uma construção.',
        kind: 'speed',
        amount: 900,
        job: 'build',
        rarity: 'uncommon'
    },
    {
        id: 'research900',
        name: 'Aceleração de pesquisa · 15 min',
        category: 'Aceleradores',
        description: 'Reduz em 15 minutos o tempo restante de uma pesquisa.',
        kind: 'speed',
        amount: 900,
        job: 'tech',
        rarity: 'uncommon'
    },
    {
        id: 'train900',
        name: 'Aceleração de treinamento · 15 min',
        category: 'Aceleradores',
        description: 'Reduz em 15 minutos o tempo restante do treinamento de tropas.',
        kind: 'speed',
        amount: 900,
        job: 'train',
        rarity: 'uncommon'
    },
    {
        id: 'heal900',
        name: 'Aceleração de cura · 15 min',
        category: 'Aceleradores',
        description: 'Reduz em 15 minutos o tempo restante da cura no hospital.',
        kind: 'speed',
        amount: 900,
        job: 'heal',
        rarity: 'uncommon'
    },
    {
        id: 'march25',
        name: 'Aceleração de marcha · 25%',
        category: 'Aceleradores',
        description: 'Reduz em 25% o tempo restante do percurso atual, sem alterar o progresso já percorrido. Não se aplica às marchas imperiais, de ajuda ou de ataque conjunto.',
        kind: 'march',
        amount: 25,
        rarity: 'rare'
    },
    {
        id: 'shield1',
        name: 'Escudo da Paz · 1 h',
        category: 'Proteção',
        description: 'Adiciona 1 hora de proteção contra invasões (até 72 horas acumuladas).',
        kind: 'shield',
        amount: 3600,
        rarity: 'uncommon'
    },
    {
        id: 'shield8',
        name: 'Escudo da Paz · 8 h',
        category: 'Proteção',
        description: 'Adiciona 8 horas de proteção contra invasões (até 72 horas acumuladas).',
        kind: 'shield',
        amount: 28800,
        rarity: 'rare'
    },
    {
        id: 'repair',
        name: 'Kit de reparo',
        category: 'Proteção',
        description: 'Repara até 50 pontos de dano à muro construído.',
        kind: 'repair',
        amount: 50
    },
    {
        id: 'medkit',
        name: 'Kit de cura',
        category: 'Proteção',
        description: 'Cura instantaneamente até 10 soldados feridos que ainda não estão em tratamento.',
        kind: 'heal',
        amount: 10
    },
    {
        id: 'xp20',
        name: 'Experiência de comandante · 20',
        category: 'Comandantes',
        description: 'Concede 20 pontos de experiência ao comandante escolhido.',
        kind: 'xp',
        amount: 20
    },
    {
        id: 'xp100',
        name: 'Experiência de comandante · 100',
        category: 'Comandantes',
        description: 'Concede 100 pontos de experiência ao comandante escolhido.',
        kind: 'xp',
        amount: 100,
        rarity: 'rare'
    },
    {
        id: 'sword',
        name: 'Espada da Aurora',
        category: 'Equipamentos',
        description: 'Use para guardar no arsenal uma peça rara: Arma militar. Equipe-a na tela da Ferraria.',
        kind: 'gear',
        target: 0,
        rarity: 'rare'
    },
    {
        id: 'bow',
        name: 'Arco do Explorador',
        category: 'Equipamentos',
        description: 'Use para guardar no arsenal uma peça rara: Acessório de coleta. Equipe-a na tela da Ferraria.',
        kind: 'gear',
        target: 1,
        rarity: 'rare'
    },
    {
        id: 'armor',
        name: 'Armadura do Vale',
        category: 'Equipamentos',
        description: 'Use para guardar no arsenal uma peça rara: Armadura defensiva. Equipe-a na tela da Ferraria.',
        kind: 'gear',
        target: 2,
        rarity: 'rare'
    },
    {
        id: 'recruit0',
        name: 'Carta de recrutamento · Infantaria',
        category: 'Recrutamento',
        description: 'Recruta 10 soldados de infantaria instantaneamente. Requer o Quartel.',
        kind: 'recruit',
        target: 0,
        amount: 10
    },
    {
        id: 'recruit1',
        name: 'Carta de recrutamento · Arqueiros',
        category: 'Recrutamento',
        description: 'Recruta 10 arqueiros instantaneamente. Requer o Campo de arqueiros.',
        kind: 'recruit',
        target: 1,
        amount: 10
    },
    {
        id: 'recruit2',
        name: 'Carta de recrutamento · Cavalaria',
        category: 'Recrutamento',
        description: 'Recruta 10 cavaleiros instantaneamente. Requer o Estábulo.',
        kind: 'recruit',
        target: 2,
        amount: 10,
        rarity: 'uncommon'
    },
    {
        id: 'recruit3',
        name: 'Carta de recrutamento · Cerco',
        category: 'Recrutamento',
        description: 'Recruta 5 máquinas de cerco instantaneamente. Requer a Oficina de cerco.',
        kind: 'recruit',
        target: 3,
        amount: 5,
        rarity: 'uncommon'
    },
    {
        id: 'supplies',
        name: 'Baú de recursos',
        category: 'Baús',
        description: 'Contém pacotes de 100 madeira, 100 comida e 50 pedra. Os pacotes ficam no inventário.',
        kind: 'chest',
        contents: {
            wood100: 1,
            food100: 1,
            stone50: 1
        }
    },
    {
        id: 'military',
        name: 'Baú militar',
        category: 'Baús',
        description: 'Contém uma carta de recrutamento de infantaria (10), um kit de cura e uma aceleração de 5 minutos.',
        kind: 'chest',
        contents: {
            recruit0: 1,
            medkit: 1,
            speed300: 1
        },
        rarity: 'uncommon'
    },
    {
        id: 'royal',
        name: 'Baú imperial',
        category: 'Baús',
        description: 'Contém pacotes de 500 madeira e 500 comida, um Escudo da Paz de 8 horas e 100 pontos de experiência de comandante.',
        kind: 'chest',
        contents: {
            wood500: 1,
            food500: 1,
            shield8: 1,
            xp100: 1
        },
        rarity: 'rare'
    },
    {
        id: 'wood2500',
        name: 'Madeira · 2.500',
        category: 'Recursos',
        description: 'Receba 2.500 unidades de madeira.',
        kind: 'resource',
        target: 0,
        amount: 2500,
        rarity: 'rare'
    },
    {
        id: 'food2500',
        name: 'Comida · 2.500',
        category: 'Recursos',
        description: 'Receba 2.500 unidades de comida.',
        kind: 'resource',
        target: 1,
        amount: 2500,
        rarity: 'rare'
    },
    {
        id: 'stone1250',
        name: 'Pedra · 1.250',
        category: 'Recursos',
        description: 'Receba 1.250 unidades de pedra.',
        kind: 'resource',
        target: 2,
        amount: 1250,
        rarity: 'rare'
    },
    {
        id: 'iron625',
        name: 'Ferro · 625',
        category: 'Recursos',
        description: 'Receba 625 unidades de ferro.',
        kind: 'resource',
        target: 3,
        amount: 625,
        rarity: 'rare'
    },
    {
        id: 'speed28800',
        name: 'Aceleração · 8 h',
        category: 'Aceleradores',
        description: 'Reduz em 8 horas o tempo restante de uma fila interna.',
        kind: 'speed',
        amount: 28800,
        rarity: 'rare'
    },
    {
        id: 'shield24',
        name: 'Escudo da Paz · 24 h',
        category: 'Proteção',
        description: 'Adiciona 24 horas de proteção até o limite de 72 horas.',
        kind: 'shield',
        amount: 86400,
        rarity: 'rare'
    },
    {
        id: 'campaignChest',
        name: 'Baú de campanha',
        category: 'Baús',
        description: 'Pacotes de 2.500 madeira, 2.500 comida, 1.250 pedra, 625 ferro, aceleração de 1 hora e 100 XP.',
        kind: 'chest',
        contents: {
            wood2500: 1,
            food2500: 1,
            stone1250: 1,
            iron625: 1,
            speed3600: 1,
            xp100: 1
        },
        rarity: 'rare'
    },
    {
        id: 'mat1',
        name: 'Couro curtido',
        category: 'Materiais',
        description: 'Material comum de forja.',
        kind: 'material'
    },
    {
        id: 'mat2',
        name: 'Ferro temperado',
        category: 'Materiais',
        description: 'Material incomum de forja.',
        kind: 'material',
        rarity: 'uncommon'
    },
    {
        id: 'mat3',
        name: 'Aço de guerra',
        category: 'Materiais',
        description: 'Material raro de forja.',
        kind: 'material',
        rarity: 'rare'
    },
    {
        id: 'mat4',
        name: 'Gema do reino',
        category: 'Materiais',
        description: 'Material épico de forja.',
        kind: 'material',
        rarity: 'epic'
    },
    {
        id: 'mat5',
        name: 'Relíquia antiga',
        category: 'Materiais',
        description: 'Material lendário de forja.',
        kind: 'material',
        rarity: 'legendary'
    },
    {
        id: 'presa',
        name: 'Presa de lobo',
        category: 'Troféus',
        description: 'Arrancada de lobos e tocas. Troque no Pavilhão de caça.',
        kind: 'trofeu'
    },
    {
        id: 'insignia',
        name: 'Insígnia de clã',
        category: 'Troféus',
        description: 'Osso e ferro com a marca de uma tribo orc. Troque no Pavilhão de caça.',
        kind: 'trofeu',
        rarity: 'uncommon'
    },
    {
        id: 'runa',
        name: 'Runa de granito',
        category: 'Troféus',
        description: 'Lasca da pele de um gigante, ainda morna. Só sai do Gigante de granito.',
        kind: 'trofeu',
        rarity: 'epic'
    },
    {
        id: 'cinza',
        name: 'Brasa do Rei',
        category: 'Troféus',
        description: 'Brasa da coroa partida, que não apaga. Só sai do Rei das Cinzas.',
        kind: 'trofeu',
        rarity: 'legendary'
    },
    {
        id: 'vigor10',
        name: 'Caldo de campanha · 10',
        category: 'Vigor',
        description: 'Repõe 10 pontos de vigor.',
        kind: 'vigor',
        amount: 10,
        rarity: 'uncommon'
    },
    {
        id: 'vigor25',
        name: 'Tônico do caçador · 25',
        category: 'Vigor',
        description: 'Repõe 25 pontos de vigor.',
        kind: 'vigor',
        amount: 25,
        rarity: 'rare'
    },
    {
        id: 'vigor50',
        name: 'Elixir de vigor · 50',
        category: 'Vigor',
        description: 'Repõe 50 pontos de vigor.',
        kind: 'vigor',
        amount: 50,
        rarity: 'epic'
    },
    {
        id: 'vigor100',
        name: 'Fôlego do campeão · 100',
        category: 'Vigor',
        description: 'Repõe 100 pontos de vigor.',
        kind: 'vigor',
        amount: 100,
        rarity: 'legendary'
    },
    {
        id: 'buffProd8',
        name: 'Bênção da Colheita · 8 h',
        category: 'Bônus',
        description: 'Produção 25% maior por 8 horas. Usos repetidos somam duração, até 72 horas.',
        kind: 'buff',
        buff: 'producao',
        amount: 28800,
        rarity: 'rare'
    },
    {
        id: 'buffAtk1',
        name: 'Estandarte de Guerra · 1 h',
        category: 'Bônus',
        description: 'Ataque 10% maior por 1 hora. Usos repetidos somam duração, até 12 horas.',
        kind: 'buff',
        buff: 'ataque',
        amount: 3600,
        rarity: 'rare'
    },
    {
        id: 'buffDef4',
        name: 'Juramento da Guarda · 4 h',
        category: 'Bônus',
        description: 'Defesa 10% maior por 4 horas. Usos repetidos somam duração, até 24 horas.',
        kind: 'buff',
        buff: 'defesa',
        amount: 14400,
        rarity: 'rare'
    },
    {
        id: 'tpStart',
        name: 'Teleporte de estreia',
        category: 'Teletransporte',
        description: 'Leva sua cidade a um local escolhido. Vale só até o castelo 5.',
        kind: 'teleport',
        mode: 'inicial',
        rarity: 'uncommon'
    },
    {
        id: 'tpRandom',
        name: 'Teleporte aleatório',
        category: 'Teletransporte',
        description: 'Leva sua cidade a um terreno livre sorteado no reino.',
        kind: 'teleport',
        mode: 'aleatorio',
        rarity: 'uncommon'
    },
    {
        id: 'tpAlliance',
        name: 'Teleporte de aliança',
        category: 'Teletransporte',
        description: 'Leva sua cidade para perto de um aliado ou de um forte da aliança.',
        kind: 'teleport',
        mode: 'alianca',
        rarity: 'rare'
    },
    {
        id: 'tpTarget',
        name: 'Teleporte dirigido',
        category: 'Teletransporte',
        description: 'Leva sua cidade a qualquer terreno livre que você escolher.',
        kind: 'teleport',
        mode: 'alvo',
        rarity: 'epic'
    }
];
for (const d of itemCatalog)Object.assign(d, {
    rarity: d.rarity || 'common',
    empilha: true,
    limite: 100000,
    expira: null,
    arte: d.art || d.id
});
function itemOrigins(id) {
    const o = [];
    if (id === 'tpStart') o.push('início da conta');
    if (missionItems.includes(id)) o.push('missões');
    if (dailyItems.includes(id)) o.push('presente diário');
    if (dailyPrizes.some((p)=>p[id])) o.push('atividade diária');
    if (weeklyPrizes.some((p)=>p[id])) o.push('atividade semanal');
    if (allianceStore.some((x)=>x.id === id)) o.push('loja da aliança');
    if ([
        1,
        5,
        10,
        20,
        50
    ].some((l)=>lordPrize(l)[id])) o.push('nível do senhor');
    if (id === 'xp20') o.push('vitória em expedição');
    if (id === 'speed30') o.push('recompensas de capítulo');
    if (/^mat/.test(id)) o.push('poço dos desejos', 'contratos da taverna');
    if (id === 'speed300' || id === 'speed3600' || id === 'xp100') o.push('contratos da taverna');
    for (const c of itemCatalog)if (c.contents?.[id]) o.push('baú: ' + c.name);
    return o;
}
const itemsById = Object.fromEntries(itemCatalog.map((x)=>[
        x.id,
        x
    ]));
const itemLimit = 100000;
function itemCount(s, id) {
    return id === 'speed30' ? s.boost : s.inventory?.[id] || 0;
}
function modifyItem(s, id, amount) {
    check(Object.hasOwn(itemsById, id) && Number.isSafeInteger(amount), 'INVALID');
    const total = itemCount(s, id) + amount;
    check(total >= 0 && total <= itemLimit, 'ITEM_LIMIT');
    if (id === 'speed30') s.boost = total;
    else if (total) s.inventory[id] = total;
    else delete s.inventory[id];
}
function validInventory(s) {
    return s.inventory && Object.getPrototypeOf(s.inventory) !== null && typeof s.inventory === 'object' && !Array.isArray(s.inventory) && Object.entries(s.inventory).every(([k, n])=>Object.hasOwn(itemsById, k) && k !== 'speed30' && Number.isSafeInteger(n) && Number(n) > 0 && Number(n) <= itemLimit) && Number.isSafeInteger(s.boost) && s.boost >= 0 && s.boost <= itemLimit;
}
function itemJobs(s, item) {
    return s.jobs.filter((j)=>j.end > s.t && j.start <= s.t && (item.kind === 'march' ? [
            'out',
            'back'
        ].includes(j.kind) && ![
            'capital',
            'assist',
            'rally'
        ].includes(j.action) : [
            'build',
            'tech',
            'train',
            'heal',
            'trap',
            'forge'
        ].includes(j.kind) && (!item.job || j.kind === item.job)));
}
const shieldLimitHours = 72;
function itemAvailability(s, d, i) {
    const owned = itemCount(s, d.id), no = (reason, code = 'ITEM_TARGET')=>({
            max: 0,
            reason,
            code
        });
    if (!owned) return no('Você não possui este item.', 'ITEM_EMPTY');
    let max = Math.min(1000, owned), reason = '';
    if (d.kind === 'resource') {
        const k = d.target, remaining = Number.MAX_SAFE_INTEGER - s.pending[k] + Math.max(0, cap(s) - s.r[k]);
        max = Math.min(max, Math.floor(remaining / d.amount));
        reason = 'A reserva de recursos está no limite.';
    }
    if (d.kind === 'speed' || d.kind === 'march') {
        const j = itemJobs(s, d).find((j)=>j.id === i);
        if (!j) return no(d.kind === 'march' ? 'Nenhuma marcha comum em andamento.' : 'Nenhuma fila compatível em andamento.');
        max = Math.min(max, d.kind === 'march' ? 1 : Math.ceil((j.end - s.t) / (d.amount * 1000)));
    }
    if (d.kind === 'material') return no('Materiais são usados na Ferraria.');
    if (d.kind === 'trofeu') return no('Troféus são trocados no Pavilhão de caça.');
    if (d.kind === 'vigor') {
        max = Math.min(max, Math.floor(vigorCabe(s) / d.amount));
        reason = vigorTotal(s) + d.amount > VIGOR.teto ? 'O vigor não passa de ' + VIGOR.teto + ' pontos.' : 'O limite de poções de hoje, ' + VIGOR.pocaoPorDia + ' pontos, foi alcançado.';
    }
    if (d.kind === 'shield') {
        if (s.jobs.some((j)=>j.kind === 'out' && hostile(j.action) || j.kind === 'hold' && j.action === 'rally' && (j.rallyHost || !j.capital))) return no('Aguarde o término da invasão para ativar o escudo.');
        max = Math.min(max, Math.floor((s.t + shieldLimitHours * 3600000 - Math.max(s.t, s.region.shield)) / (d.amount * 1000)));
        reason = 'A proteção acumulada não pode passar de 72 horas.';
    }
    if (d.kind === 'teleport') {
        const motivo = teleportBlock(s, d.mode);
        if (motivo) return no(TELEPORT_WHY[motivo], motivo);
        max = 1;
    }
    if (d.kind === 'buff') {
        max = Math.min(max, Math.floor((s.t + RULES.bonus[d.buff].tetoHoras * 3600000 - Math.max(s.t, s.buffs?.[d.buff] || 0)) / (d.amount * 1000)));
        reason = 'Este bônus já está no limite de ' + RULES.bonus[d.buff].tetoHoras + ' horas.';
    }
    if (d.kind === 'gear') {
        max = Math.min(max, 1);
        if ((s.gear?.items.length || 0) + s.jobs.filter((j)=>j.kind === 'forge').length >= RULES.equipamento.maximo) return no('O arsenal está cheio. Desmanche uma peça na Ferraria.');
    }
    if (d.kind === 'xp') {
        if (!Number.isSafeInteger(i) || i < 0 || i >= 3) return no('Selecione um comandante.');
        max = Math.min(max, Math.floor((Number.MAX_SAFE_INTEGER - s.region.xp[i]) / d.amount));
        reason = 'O comandante atingiu o limite de XP.';
    }
    if (d.kind === 'repair') {
        if (!s.levels[12]) return no('Construa o muro primeiro.');
        max = Math.min(max, Math.ceil(s.region.breach / d.amount));
        reason = 'O muro já está totalmente reparado.';
    }
    if (d.kind === 'heal') {
        if (!s.levels[3]) return no('Construa o hospital primeiro.');
        max = Math.min(max, Math.ceil(sum(s.hurt) / d.amount));
        reason = 'Não há soldados feridos aguardando tratamento.';
    }
    if (d.kind === 'recruit') {
        if (!s.levels[schools[d.target]]) return no('Construa ' + names[schools[d.target]] + ' primeiro.');
        max = Math.min(max, Math.floor(armySpace(s) / d.amount));
        if (max < 1) return no('Não há vagas suficientes no exército. Melhore o castelo ou as construções militares.', 'ARMY_CAPACITY');
    }
    if (d.kind === 'chest') {
        for (const [id, n] of Object.entries(d.contents))max = Math.min(max, Math.floor((itemLimit - itemCount(s, id)) / n));
        if (max < 1) return no('O inventário está cheio para um dos itens deste baú.', 'ITEM_LIMIT');
    }
    return max > 0 ? {
        max,
        reason: '',
        code: ''
    } : no(reason || 'O item ainda não pode ser utilizado.');
}
function marchProgress(j, t) {
    const start = j.motionAt ?? j.start, from = j.motionFraction ?? 0;
    return Math.max(0, Math.min(1, from + (1 - from) * (t - start) / Math.max(1, j.end - start)));
}
function travelDuration(j) {
    return j.travelDuration ?? Math.max(1, j.end - j.start);
}
const TELEPORT_WHY = {
    MARCHES: 'Recolha todas as marchas, coletas, reforços e caravanas antes de mudar.',
    COOLDOWN: 'Espere 30 minutos entre duas mudanças.',
    REQUIREMENT: 'Só vale até o castelo 5.',
    NOT_ALLY: 'Entre em uma aliança para usar.'
};
function applyItem(s, id, n = 1, i, w = s, p) {
    check(typeof id === 'string' && Object.hasOwn(itemsById, id), 'INVALID');
    const item = itemsById[id], k = item.target, amount = item.amount || 0;
    check(Number.isSafeInteger(n) && n > 0 && n <= 1000 && itemCount(s, id) >= n, 'ITEM_EMPTY');
    const available = itemAvailability(s, item, i);
    check(n <= available.max, available.code || 'ITEM_TARGET');
    switch(item.kind){
        case 'vigor':
            vigorSoma(s, amount * n, true);
            break;
        case 'resource':
            {
                let d = zero();
                d[k] = amount * n;
                credit(s, d, 'Inventário: ' + item.name);
                break;
            }
        case 'speed':
        case 'march':
            {
                let j = itemJobs(s, item).find((j)=>j.id === i);
                check(j, 'ITEM_TARGET');
                let remain = j.end - s.t;
                if (item.kind === 'speed') check(n <= Math.ceil(remain / (amount * 1000)), 'ITEM_TARGET');
                if (item.kind === 'march') {
                    j.travelDuration = travelDuration(j);
                    j.motionFraction = marchProgress(j, s.t);
                    j.motionAt = s.t;
                }
                j.end = s.t + Math.max(0, remain - (item.kind === 'march' ? Math.ceil(remain * .25) : amount * n * 1000));
                advance(s, s.t, w);
                break;
            }
        case 'shield':
            s.region.shield = Math.max(s.t, s.region.shield) + amount * n * 1000;
            break;
        case 'teleport':
            useTeleport(w, s, item.mode, p);
            break;
        case 'buff':
            s.buffs = {
                ...s.buffs,
                [item.buff]: Math.max(s.t, s.buffs?.[item.buff] || 0) + amount * n * 1000
            };
            break;
        case 'repair':
            check(s.levels[12] && s.region.breach > 0 && n <= Math.ceil(s.region.breach / amount), 'ITEM_TARGET');
            s.region.breach = Math.max(0, s.region.breach - amount * n);
            if (!s.region.breach) muroPronto(s);
            break;
        case 'heal':
            {
                check(s.levels[3] && sum(s.hurt) > 0 && n <= Math.ceil(sum(s.hurt) / amount), 'ITEM_TARGET');
                let rest = amount * n;
                s.hurt.forEach((v, k)=>{
                    let healed = Math.min(v, rest);
                    s.hurt[k] -= healed;
                    s.army[k] += healed;
                    s.healed += healed;
                    rest -= healed;
                });
                recordActivity(s, 2, amount * n - rest);
                break;
            }
        case 'xp':
            check(Number.isSafeInteger(i) && i >= 0 && i < 3, 'ITEM_TARGET');
            s.region.xp[i] += amount * n;
            break;
        case 'gear':
            {
                const d = LEGACY_GEAR[k];
                addGear(s, d.slot, d.line, 2, 0);
                break;
            }
        case 'recruit':
            check(s.levels[schools[k]], 'ITEM_TARGET');
            check(amount * n <= armySpace(s), 'ARMY_CAPACITY');
            s.army[k] += amount * n;
            if (k === 0) s.trained += amount * n;
            recordActivity(s, 2, amount * n);
            break;
        case 'chest':
            for (const [id, count] of Object.entries(item.contents))modifyItem(s, id, count * n);
            break;
        default:
            throw Error('INVALID');
    }
    modifyItem(s, id, -n);
}
function missionItemsAhead(s, n) {
    const r = {};
    for(let k = 0; k < n; k++){
        const id = missionItems[(s.reward + k) % missionItems.length];
        r[id] = (r[id] || 0) + 1;
    }
    return r;
}
const missionItems = [
    'wood100',
    'food100',
    'stone50',
    'speed300',
    'build900',
    'supplies',
    'recruit0',
    'military',
    'medkit',
    'xp20',
    'shield1',
    'research900',
    'royal',
    'speed3600'
];
function rewardItem(s) {
    const id = missionItems[(s.reward - 1) % missionItems.length];
    if (itemCount(s, id) < itemLimit) modifyItem(s, id, 1);
}
const dailyItems = [
    'wood100',
    'food100',
    'stone50',
    'speed30',
    'iron25',
    'supplies',
    'speed300',
    'xp20',
    'medkit',
    'repair',
    'build900',
    'recruit0',
    'train900',
    'wood500',
    'food500',
    'stone250',
    'shield1',
    'iron125',
    'research900',
    'heal900',
    'march25',
    'recruit1',
    'military',
    'recruit2',
    'xp100',
    'recruit3',
    'shield8',
    'sword',
    'bow',
    'armor',
    'speed3600',
    'royal',
    'buffProd8',
    'buffAtk1',
    'buffDef4',
    'tpRandom'
];
const VIP_VERSAO = 2;
const vipNivel = (s)=>{
    if (!s.vip) return 0;
    let n = 1;
    for (const l of VIP.niveis)if (s.vip.pontos >= l.pontos) n = l.n;
    return n;
};
const vipAtivo = (s, at = s.t)=>!!s.vip && at < s.vip.ativoAte;
const vipGratis = (s)=>{
    const n = vipNivel(s);
    return n ? VIP.niveis[n - 1].gratisSeg : FREE_SECONDS;
};
const vipProducao = (s)=>vipAtivo(s) ? VIP.niveis[vipNivel(s) - 1].producao : 0;
const vipHoje = (s)=>!!s.vip && periodDay(s.t) > (s.vip.concessoes.presenca ?? -1);
function vipView(s) {
    const nivel = vipNivel(s), dados = nivel ? VIP.niveis[nivel - 1] : null, ativo = vipAtivo(s);
    return {
        nivel,
        pontos: s.vip?.pontos || 0,
        proximo: VIP.niveis[nivel]?.pontos ?? null,
        ativo,
        venceEm: s.vip?.ativoAte || 0,
        restante: ativo ? s.vip.ativoAte - s.t : 0,
        gratisSeg: vipGratis(s),
        producao: vipProducao(s),
        diarioDisponivel: vipHoje(s),
        presenca: VIP.fontes.presenca.pontos,
        diario: {
            ...ativo ? dados.diario : {}
        },
        historico: (s.vip?.hist || []).map((h)=>({
                ...h
            }))
    };
}
function postAdd(s, m) {
    s.post = s.post || [];
    if (s.post.some((x)=>x.id === m.id)) return;
    s.post.unshift({
        de: 'Chancelaria do vale',
        t: s.t,
        lido: false,
        itens: {},
        resgatado: false,
        expira: null,
        importante: false,
        ...m
    });
    for(let i = s.post.length - 1; i >= 0 && s.post.length > RULES.correio.maximo; i--)if (!postPendente(s.post[i])) s.post.splice(i, 1);
}
const postPendente = (m)=>!m.resgatado && Object.keys(m.itens).length > 0;
function vipConcessao(s, { chave, periodo = 1, pontos = 0, ms = 0, origem }) {
    if (!s.vip || (s.vip.concessoes[chave] ?? -1) >= periodo) return false;
    check(Number.isSafeInteger(pontos) && pontos >= 0 && Number.isSafeInteger(ms) && ms >= 0 && (pontos > 0 || ms > 0), 'INVALID');
    const antes = vipNivel(s);
    s.vip.concessoes[chave] = periodo;
    s.vip.pontos += pontos;
    if (ms) s.vip.ativoAte = Math.max(s.t, s.vip.ativoAte) + ms;
    s.vip.hist = [
        {
            t: s.t,
            pontos,
            origem,
            ...ms ? {
                ms
            } : {}
        },
        ...s.vip.hist
    ].slice(0, VIP.historico);
    for(let l = antes + 1; l <= vipNivel(s); l++)postAdd(s, {
        id: 'vip-' + l,
        cat: 'sistema',
        titulo: 'VIP ' + l + ' alcançado',
        texto: 'Conclusão grátis até ' + VIP.niveis[l - 1].gratisSeg / 60 + ' minutos, para sempre. Com o VIP ativo, produção ' + Math.round(VIP.niveis[l - 1].producao * 100) + '% maior.'
    });
    return true;
}
function vipPontos(s, fonte, id = '', indice = 0) {
    const f = VIP.fontes[fonte], pontos = Array.isArray(f.pontos) ? f.pontos[indice] : f.pontos;
    return vipConcessao(s, {
        chave: fonte + (id ? ':' + id : ''),
        periodo: f.ciclo === 'dia' ? periodDay(s.t) : f.ciclo === 'semana' ? periodWeek(s.t) : 1,
        pontos,
        ms: (f.horas || 0) * 3600000,
        origem: f.nome
    });
}
function vipIniciar(s) {
    s.vip = {
        versao: VIP_VERSAO,
        pontos: 0,
        ativoAte: 0,
        hist: [],
        concessoes: {},
        pacote: false
    };
    vipConcessao(s, {
        chave: 'inicial',
        ms: VIP.ativacaoInicialDias * 86400000,
        origem: 'Ativação inicial'
    });
}
function vipMigrar(s) {
    const v = s.vip;
    if (!v || v.versao === VIP_VERSAO || !Number.isSafeInteger(v.pontos) || v.pontos < 0 || !Array.isArray(v.hist)) return;
    const antigos = [
        100,
        150,
        200,
        300,
        400
    ], caps = VIP.fontes.capitulo.pontos;
    let excesso = 0;
    const hist = v.hist.filter((h)=>{
        if (h?.origem === 'Missão' || h?.origem === 'Meta do reino') {
            excesso += h.pontos;
            return false;
        }
        if (h?.origem === 'Capítulo') {
            const k = antigos.indexOf(h.pontos);
            if (k >= 0) {
                excesso += h.pontos - caps[k];
                h.pontos = caps[k];
                h.origem = VIP.fontes.capitulo.nome;
            }
        }
        return true;
    });
    s.vip = {
        versao: VIP_VERSAO,
        pontos: Math.max(0, v.pontos - excesso),
        ativoAte: 0,
        hist,
        concessoes: {
            presenca: Number.isSafeInteger(v.diario) ? v.diario : -1
        },
        pacote: true
    };
    for (const id of s.story?.capitulos || [])s.vip.concessoes['capitulo:' + id] = 1;
    if (excesso) {
        s.vip.hist.unshift({
            t: s.t,
            pontos: -excesso,
            origem: 'Ajuste de missões iniciais'
        });
        postAdd(s, {
            id: 'vip-ajuste',
            cat: 'sistema',
            de: 'Sir Aldric',
            titulo: 'O VIP mudou',
            texto: 'Missões comuns deixaram de dar pontos VIP: ' + excesso + ' pontos delas foram devolvidos. Os demais continuam seus, e a ativação de 30 dias começou agora.'
        });
    }
    vipConcessao(s, {
        chave: 'inicial',
        ms: VIP.ativacaoInicialDias * 86400000,
        origem: 'Ativação inicial'
    });
}
function vipConceder(s) {
    if (!s.vip) vipIniciar(s);
    if (!s.story) return;
    const enviado = s.vip.pacote || s.story.pacote;
    s.vip.pacote = s.story.pacote = s.story.premio = true;
    if (enviado) return;
    postAdd(s, {
        id: 'boasvindas',
        cat: 'presentes',
        de: 'Sir Aldric',
        titulo: 'Boas-vindas ao vale',
        importante: true,
        texto: tratar(s, '{Meu senhor|Minha senhora}, as casas fiéis enviaram mantimentos. O VIP 1 do seu reino já está ativo. Guarde o Escudo da Paz para quando precisar.'),
        itens: {
            ...RULES.boasVindas
        }
    });
}
function vipOrder(s, { op }) {
    check(op === 'diario', 'INVALID');
    check(vipHoje(s), 'REQUIREMENT');
    for (const [id, n] of Object.entries(vipView(s).diario)){
        check(itemCount(s, id) + n <= itemLimit, 'ITEM_LIMIT');
        modifyItem(s, id, n);
    }
    vipPontos(s, 'presenca');
}
function vipAviso(s) {
    const fim = s.vip?.ativoAte || 0;
    if (!fim || fim > s.t || (s.vip.concessoes.aviso ?? -1) >= fim) return;
    s.vip.concessoes.aviso = fim;
    postAdd(s, {
        id: 'vip-fim-' + fim,
        cat: 'sistema',
        de: 'Sir Aldric',
        titulo: 'A ativação VIP terminou',
        t: fim,
        texto: 'O nível VIP ' + vipNivel(s) + ', os pontos e a conclusão grátis continuam seus. A produção extra e os itens do dia voltam quando o VIP for reativado.'
    });
}
function postAviso(s) {
    const fim = s.region.shield;
    if (!s.vip || s.avisoEscudo === fim || fim <= s.t || s.t < fim - RULES.correio.avisoEscudoMs) return;
    s.avisoEscudo = fim;
    postAdd(s, {
        id: 'escudo-' + fim,
        cat: 'militar',
        de: 'Sir Aldric',
        titulo: 'A proteção está no fim',
        t: s.t,
        expira: fim,
        texto: 'O Escudo da Paz termina em menos de duas horas. Reforce a muralha ou use outro escudo.'
    });
}
function postView(s) {
    const mensagens = (s.post || []).filter((m)=>m.expira === null || m.expira > s.t || postPendente(m)).map((m)=>({
            ...m,
            itens: {
                ...m.itens
            }
        })).sort((a, b)=>b.t - a.t);
    return {
        mensagens,
        naoLidas: mensagens.filter((m)=>!m.lido).length,
        pendentes: mensagens.filter(postPendente).length
    };
}
const postCabe = (s, m)=>Object.entries(m.itens).every(([id, n])=>itemCount(s, id) + n <= itemLimit);
function postColetar(s, m) {
    for (const [id, n] of Object.entries(m.itens))modifyItem(s, id, n);
    m.resgatado = true;
    m.lido = true;
}
function postOrder(s, d) {
    const { op, id } = d, lista = s.post || [];
    if (op === 'apagarRelatorio') {
        const i = s.mail.findIndex((m)=>m.t === d.t && m.id === d.id && m.title === d.titulo);
        check(i >= 0, 'INVALID');
        s.mail.splice(i, 1);
        return;
    }
    if (op === 'lerTudo') {
        for (const m of lista)m.lido = true;
        return;
    }
    if (op === 'apagarLidas') {
        s.post = lista.filter((m)=>!m.lido || postPendente(m));
        return;
    }
    if (op === 'coletarTudo') {
        check(lista.some(postPendente), 'EMPTY');
        let n = 0;
        for (const m of lista)if (postPendente(m) && postCabe(s, m)) {
            postColetar(s, m);
            n++;
        }
        check(n > 0, 'ITEM_LIMIT');
        return;
    }
    const m = lista.find((x)=>x.id === id);
    check(m, 'INVALID');
    if (op === 'ler') m.lido = true;
    else if (op === 'coletar') {
        check(postPendente(m), 'REQUIREMENT');
        check(postCabe(s, m), 'ITEM_LIMIT');
        postColetar(s, m);
    } else if (op === 'apagar') {
        check(!postPendente(m), 'REQUIREMENT');
        s.post = lista.filter((x)=>x !== m);
    } else check(false, 'INVALID');
}
const validVip = (v)=>!!v && v.versao === VIP_VERSAO && Number.isSafeInteger(v.pontos) && v.pontos >= 0 && Number.isSafeInteger(v.ativoAte) && v.ativoAte >= 0 && typeof v.pacote === 'boolean' && !!v.concessoes && typeof v.concessoes === 'object' && !Array.isArray(v.concessoes) && Object.values(v.concessoes).every((n)=>Number.isSafeInteger(n)) && Array.isArray(v.hist) && v.hist.every((h)=>h && Number.isSafeInteger(h.t) && Number.isSafeInteger(h.pontos) && typeof h.origem === 'string' && (h.ms === undefined || Number.isSafeInteger(h.ms)));
const validMensagem = (m)=>!!m && [
        'id',
        'de',
        'titulo',
        'texto'
    ].every((k)=>typeof m[k] === 'string') && [
        'sistema',
        'presentes',
        'militar'
    ].includes(m.cat) && Number.isSafeInteger(m.t) && (m.expira === null || Number.isSafeInteger(m.expira)) && [
        'lido',
        'resgatado',
        'importante'
    ].every((k)=>typeof m[k] === 'boolean') && !!m.itens && typeof m.itens === 'object' && !Array.isArray(m.itens) && Object.entries(m.itens).every(([k, n])=>Object.hasOwn(itemsById, k) && Number.isSafeInteger(n) && n > 0 && n <= itemLimit);
const validPost = (p)=>Array.isArray(p) && p.every(validMensagem) && new Set(p.map((m)=>m.id)).size === p.length;
const dailyTasks = [
    [
        'Recolher produção',
        250,
        20,
        'hud_wood'
    ],
    [
        'Concluir uma construção',
        1,
        25,
        'item_build900'
    ],
    [
        'Treinar ou curar soldados',
        20,
        20,
        'infantaria'
    ],
    [
        'Concluir uma pesquisa',
        1,
        15,
        'item_research900'
    ],
    [
        'Concluir expedição e retornar',
        1,
        20,
        'item_march25'
    ],
    [
        'Vencer uma batalha e retornar',
        1,
        15,
        'item_sword'
    ],
    [
        'Apoiar a aliança',
        1,
        10,
        'item_royal'
    ],
    [
        'Trazer recursos do mapa',
        160,
        25,
        'item_march25'
    ]
];
const dailyMilestones = [
    20,
    50,
    75
];
const weeklyEvents = [
    {
        title: 'Colheita do vale',
        detail: 'Recolha recursos produzidos na cidade.',
        task: 0,
        goals: [
            2000,
            6000,
            12000
        ],
        art: 'evento_colheita'
    },
    {
        title: 'Treinamento de soldados',
        detail: 'Treine ou cure soldados.',
        task: 2,
        goals: [
            100,
            250,
            500
        ],
        art: 'evento_treinamento'
    },
    {
        title: 'Rotas do reino',
        detail: 'Conclua expedições e traga suas tropas de volta.',
        task: 4,
        goals: [
            4,
            10,
            20
        ],
        art: 'evento_rotas'
    },
    {
        title: 'Bandeiras do vale',
        detail: 'Vença batalhas e conclua o retorno.',
        task: 5,
        goals: [
            2,
            5,
            10
        ],
        art: 'evento_bandeiras'
    }
];
const dailyPrizes = [
    {
        wood100: 1,
        food100: 1
    },
    {
        speed300: 1,
        stone50: 1
    },
    {
        supplies: 1,
        xp20: 1
    }
];
const weeklyPrizes = [
    {
        wood500: 1,
        food500: 1
    },
    {
        build900: 1,
        train900: 1
    },
    {
        royal: 1,
        speed3600: 1
    }
];
function periodDay(t) {
    return Math.floor(t / day);
}
function periodWeek(t) {
    return Math.floor((t / day + 3) / 7);
}
function activityState(t, l = 1) {
    return {
        day: periodDay(t),
        week: periodWeek(t),
        dayLevel: l,
        weekLevel: l,
        daily: dailyTasks.map(()=>0),
        weekly: 0,
        dayClaim: [
            false,
            false,
            false
        ],
        weekClaim: [
            false,
            false,
            false
        ]
    };
}
function migrateActivity(s) {
    const a = s.activity;
    if (a.dayLevel === undefined) a.dayLevel = 1;
    if (a.weekLevel === undefined) a.weekLevel = 1;
    if (Array.isArray(a.daily) && a.daily.length === 7) a.daily.push(0);
}
function dailyGoal(s, i) {
    const l = s.activity.dayLevel;
    if (i === 0) return dailyTasks[i][1] * (1 + Math.floor((l - 1) ** 2 / 5));
    if (i === 2) return dailyTasks[i][1] + 4 * (l - 1);
    if (i === 7) return dailyTasks[i][1] * (1 + Math.floor((l - 1) / 4));
    return dailyTasks[i][1];
}
function weeklyEvent(s) {
    const e = weeklyEvents[(s.activity.week % weeklyEvents.length + weeklyEvents.length) % weeklyEvents.length], l = s.activity.weekLevel;
    const m = e.task === 0 ? 1 + Math.floor((l - 1) ** 2 / 5) : e.task === 2 ? 1 + Math.floor((l - 1) / 8) : 1 + Math.floor((l - 1) / 15);
    return {
        ...e,
        goals: e.goals.map((n)=>n * m)
    };
}
function syncActivity(s) {
    const a = s.activity;
    if (a.day !== periodDay(s.t)) {
        a.day = periodDay(s.t);
        a.dayLevel = s.levels[0];
        a.daily = dailyTasks.map(()=>0);
        a.dayClaim = [
            false,
            false,
            false
        ];
        s.v++;
    }
    if (a.week !== periodWeek(s.t)) {
        a.week = periodWeek(s.t);
        a.weekLevel = s.levels[0];
        a.weekly = 0;
        a.weekClaim = [
            false,
            false,
            false
        ];
        s.v++;
    }
}
function validActivity(s) {
    const a = s.activity, nat = (v)=>Number.isSafeInteger(v) && v >= 0;
    const flags = (v)=>Array.isArray(v) && v.length === 3 && v.every((b)=>typeof b === 'boolean');
    const level = (v)=>Number.isSafeInteger(v) && v >= 1 && v <= MAX_LEVEL;
    return !!a && nat(a.day) && nat(a.week) && a.day <= periodDay(s.t) && a.week <= periodWeek(s.t) && level(a.dayLevel) && level(a.weekLevel) && Array.isArray(a.daily) && a.daily.length === dailyTasks.length && a.daily.every((v, i)=>nat(v) && v <= dailyGoal(s, i)) && nat(a.weekly) && a.weekly <= weeklyEvent(s).goals[2] && flags(a.dayClaim) && flags(a.weekClaim);
}
function recordActivity(s, i, n) {
    if (!Number.isSafeInteger(n) || n <= 0 || !Number.isInteger(i) || i < 0 || i >= dailyTasks.length) return;
    syncActivity(s);
    const a = s.activity, e = weeklyEvent(s), goal = dailyGoal(s, i), previous = a.daily[i];
    a.daily[i] = Math.min(goal, a.daily[i] + n);
    if (previous < goal && a.daily[i] >= goal) addLordXP(s, [
        35,
        40,
        35,
        35,
        35,
        45,
        25,
        30
    ][i]);
    if (e.task === i) a.weekly = Math.min(e.goals[2], a.weekly + n);
}
function dailyScore(s) {
    return dailyTasks.reduce((total, d, i)=>total + (s.activity.daily[i] >= dailyGoal(s, i) ? d[2] : 0), 0);
}
function activityReady(s) {
    return dailyMilestones.filter((v, i)=>dailyScore(s) >= v && !s.activity.dayClaim[i]).length + weeklyEvent(s).goals.filter((v, i)=>s.activity.weekly >= v && !s.activity.weekClaim[i]).length;
}
function activityPrize(s, weekly, i) {
    const base = (weekly ? weeklyPrizes : dailyPrizes)[i], l = weekly ? s.activity.weekLevel : s.activity.dayLevel;
    return Object.fromEntries(Object.entries(base).map(([k, v])=>{
        const kind = itemsById[k].kind, scale = kind === 'resource' ? 1 + Math.floor((l - 1) ** 2 / 15) : kind === 'speed' ? 1 + Math.floor((l - 1) / 7) : 1 + Math.floor((l - 1) / 10);
        return [
            k,
            v * scale
        ];
    }));
}
function claimActivity(s, weekly, i) {
    check(Number.isSafeInteger(i) && i >= 0 && i < 3);
    syncActivity(s);
    const a = s.activity, flags = weekly ? a.weekClaim : a.dayClaim, steps = weekly ? weeklyEvent(s).goals : dailyMilestones, prize = activityPrize(s, weekly, i);
    check(!flags[i] && (weekly ? a.weekly : dailyScore(s)) >= steps[i], 'REQUIREMENT');
    for (const [id, n] of Object.entries(prize))check(itemCount(s, id) + n <= itemLimit, 'ITEM_LIMIT');
    for (const [id, n] of Object.entries(prize))modifyItem(s, id, n);
    flags[i] = true;
    if (i === 2) vipPontos(s, weekly ? 'semana' : 'dia');
    addLordXP(s, (weekly ? 80 : 30) * (i + 1));
}
const formations = [
    {
        name: 'Equilibrada',
        desc: 'Sem requisitos ou modificadores. Adequada a qualquer exército.',
        unit: -1,
        ratio: 0
    },
    {
        name: 'Muralha de escudos',
        desc: 'Com pelo menos 35% de infantaria: infantaria recebe 6% menos dano; cavaleiros causam 8% menos dano. Segura investidas.',
        unit: 0,
        ratio: .35
    },
    {
        name: 'Investida montada',
        desc: 'Com pelo menos 25% de cavalaria: cavaleiros causam 10% mais dano e recebem 5% mais; infantaria causa 5% menos dano.',
        unit: 2,
        ratio: .25
    },
    {
        name: 'Linha de cerco',
        desc: 'Com pelo menos 15% de máquinas de cerco: cerco causa 20% mais dano contra muros; máquinas recebem 10% mais dano.',
        unit: 3,
        ratio: .15
    }
];
function validFormation(i) {
    return Number.isInteger(i) && i >= 0 && i < formations.length;
}
function activeFormation(a, i) {
    const f = formations[i];
    return f && sum(a) > 0 && (i === 0 || a[f.unit] >= sum(a) * f.ratio) ? i : 0;
}
function formationDamage(f, i, wall) {
    return f === 1 && i === 2 ? .92 : f === 2 && i === 2 ? 1.1 : f === 2 && i === 0 ? .95 : f === 3 && i === 3 && wall > 0 ? 1.2 : 1;
}
function formationReceived(f, i) {
    return f === 1 && i === 0 ? .94 : f === 2 && i === 2 ? 1.05 : f === 3 && i === 3 ? 1.1 : 1;
}
const allianceStore = [
    {
        id: 'supplies',
        price: 12,
        limit: 4,
        level: 1
    },
    {
        id: 'speed300',
        price: 15,
        limit: 4,
        level: 1
    },
    {
        id: 'medkit',
        price: 15,
        limit: 3,
        level: 1
    },
    {
        id: 'shield1',
        price: 24,
        limit: 2,
        level: 2
    },
    {
        id: 'wood2500',
        price: 40,
        limit: 2,
        level: 5
    },
    {
        id: 'food2500',
        price: 40,
        limit: 2,
        level: 5
    },
    {
        id: 'stone1250',
        price: 40,
        limit: 2,
        level: 5
    },
    {
        id: 'iron625',
        price: 40,
        limit: 2,
        level: 5
    },
    {
        id: 'campaignChest',
        price: 75,
        limit: 1,
        level: 10
    },
    {
        id: 'speed28800',
        price: 120,
        limit: 1,
        level: 15
    },
    {
        id: 'shield24',
        price: 180,
        limit: 1,
        level: 20
    },
    {
        id: 'buffProd8',
        price: 30,
        limit: 1,
        level: 3
    },
    {
        id: 'buffDef4',
        price: 35,
        limit: 1,
        level: 6
    },
    {
        id: 'buffAtk1',
        price: 35,
        limit: 1,
        level: 8
    },
    {
        id: 'tpRandom',
        price: 40,
        limit: 1,
        level: 4
    },
    {
        id: 'tpAlliance',
        price: 45,
        limit: 1,
        level: 5
    },
    {
        id: 'tpTarget',
        price: 120,
        limit: 1,
        level: 10
    }
];
const maxMerit = 5000;
function strategyState(t) {
    return {
        formation: 0,
        merit: 0,
        day: periodDay(t),
        donations: 0,
        campaignRewards: 0,
        bought: allianceStore.map(()=>0),
        victories: 0,
        best: 0
    };
}
function syncStrategy(s) {
    if (s.strategy.day !== periodDay(s.t)) {
        s.strategy.day = periodDay(s.t);
        s.strategy.donations = 0;
        s.strategy.campaignRewards = 0;
        s.strategy.bought = allianceStore.map(()=>0);
    }
    while(s.strategy.bought.length < allianceStore.length)s.strategy.bought.push(0);
}
function validStrategy(s) {
    const a = s.strategy, nat = (n)=>Number.isSafeInteger(n) && n >= 0;
    return !!a && validFormation(a.formation) && nat(a.merit) && a.merit <= maxMerit && a.day === periodDay(s.t) && nat(a.donations) && a.donations <= 6 && nat(a.campaignRewards) && a.campaignRewards <= 8 && Array.isArray(a.bought) && a.bought.length <= allianceStore.length && a.bought.every((n, i)=>nat(n) && n <= allianceStore[i].limit) && nat(a.victories) && nat(a.best) && a.best <= MAX_LEVEL;
}
function donationCost(s) {
    const scale = 1 + Math.floor((s.levels[0] - 1) / 5);
    return [
        50 * scale,
        50 * scale,
        15 * scale,
        0
    ];
}
function donationMerit(s) {
    return 12 + 2 * Math.floor((s.levels[0] - 1) / 5);
}
function addMerit(s, n) {
    s.strategy.merit = Math.min(maxMerit, s.strategy.merit + n);
}
function storeAvailability(s, i) {
    const d = allianceStore[i];
    if (!d || s.region.clan < 0 || s.levels[0] < d.level) return 0;
    return Math.max(0, Math.min(d.limit - (s.strategy.bought[i] || 0), Math.floor(s.strategy.merit / d.price), itemLimit - itemCount(s, d.id)));
}
function buyAlliance(s, i, n) {
    check(Number.isInteger(i) && Number.isSafeInteger(n) && n > 0, 'INVALID');
    syncStrategy(s);
    check(n <= storeAvailability(s, i), 'STORE_LIMIT');
    const d = allianceStore[i];
    modifyItem(s, d.id, n);
    s.strategy.merit -= d.price * n;
    s.strategy.bought[i] += n;
}
function challengeMax(s, p) {
    return tile(p).k === 4 && !same(p, first) && s.levels[0] >= 5 ? Math.min(MAX_LEVEL, s.levels[0]) : 0;
}
function challengeValid(s, p, n) {
    return Number.isInteger(n) && (n === 0 || n >= 5 && n <= challengeMax(s, p));
}
function challengeGuard(p, n) {
    const regiao = regionInfo(p).guarda;
    if (!n) return guard(p).map((v)=>Math.round(v * regiao));
    const lvl = tile(p).l, scale = 1 + (lvl - 1) * .045;
    return [
        12,
        3.4,
        3,
        1
    ].map((v)=>Math.round(v * n * scale * regiao));
}
function challengeLoot(n) {
    return [
        165,
        125,
        80,
        40
    ].map((v)=>Math.round(v * n * (1 + (n - 5) * .025)));
}
function challengeCooldown(n) {
    return Math.min(3600000, 300000 + 60000 * n);
}
function challengeReward(s, j) {
    if (!j.challenge || !j.battle?.win) return;
    s.strategy.victories = Math.min(Number.MAX_SAFE_INTEGER, s.strategy.victories + 1);
    s.strategy.best = Math.max(s.strategy.best, j.challenge);
    if (s.strategy.campaignRewards >= 8) return;
    s.strategy.campaignRewards++;
    addLordXP(s, 25 + 12 * j.challenge);
    if (s.region.clan >= 0) addMerit(s, Math.min(30, 4 + Math.floor(j.challenge / 2)));
    const id = j.challenge >= 20 ? 'campaignChest' : j.challenge >= 10 ? 'military' : 'xp20';
    if (itemCount(s, id) < itemLimit) modifyItem(s, id, 1);
}
function botMarchArmy(b, fraction) {
    const limit = Math.min(marchSize(b), Math.max(1, Math.floor(sum(b.army) * fraction))), a = zero(), total = sum(b.army);
    if (!total) return a;
    for(let i = 0; i < 4; i++)a[i] = Math.min(b.army[i], Math.floor(limit * b.army[i] / total));
    let rest = limit - sum(a);
    for(let i = 0; i < 4 && rest > 0; i++){
        const n = Math.min(rest, b.army[i] - a[i]);
        a[i] += n;
        rest -= n;
    }
    return a;
}
const WORLD = {
    regenMs: RULES.mundo.regeneracaoMs
};
const nodeCapacity = (p)=>{
    const t = tile(p);
    return RULES.mundo.estoque[t.k]?.[t.l - 1] || 0;
};
function nodeStock(w, p, t) {
    const cap = nodeCapacity(p), n = w.veins?.[String(p)];
    return n ? Math.min(cap, n.left + Math.floor(cap * Math.max(0, t - n.t) / WORLD.regenMs)) : cap;
}
function drawNode(w, p, amount, t) {
    const left = Math.max(0, Math.min(nodeCapacity(p), nodeStock(w, p, t) - amount));
    w.veins = {
        ...w.veins || {},
        [String(p)]: {
            left,
            t
        }
    };
}
function pruneNodes(w) {
    for (const k of Object.keys(w.veins || {}))if (nodeStock(w, k.split(',').map(Number), w.t) >= nodeCapacity(k.split(',').map(Number))) delete w.veins[k];
}
const TARGET_TYPES = [
    'Madeira',
    'Comida',
    'Pedra',
    'Ferro',
    'Acampamento',
    'Fortaleza',
    'Rival'
];
function findTargets(s, type, level = 0, limit = 6) {
    const [x, y] = s.base, out = [];
    if (type === 6) return s.bots.filter((b)=>!level || b.levels[0] === level).map((b)=>({
            p: b.base.slice(),
            level: b.levels[0],
            d: distance(b.base, s.base)
        })).sort((a, b)=>a.d - b.d).slice(0, limit);
    for(let dx = -40; dx <= 40; dx++)for(let dy = -40; dy <= 40; dy++){
        const p = [
            x + dx,
            y + dy
        ], { k, l } = tile(p);
        if (k !== type || level && l !== level || same(p, first) || s.used[String(p)] > s.t || type < 4 && nodeStock(s, p, s.t) < 1) continue;
        out.push({
            p,
            level: l,
            d: Math.hypot(dx, dy),
            stock: type < 4 ? nodeStock(s, p, s.t) : undefined
        });
    }
    return out.sort((a, b)=>a.d - b.d).slice(0, limit);
}
const SOMAS = {
    producao: [
        {
            id: 'vip',
            nome: 'Benefício VIP',
            valor: (s)=>vipProducao(s)
        },
        {
            id: 'pesquisa_economia',
            nome: 'Pesquisa de economia',
            valor: (s)=>economyBonus(s.tech[1])
        },
        {
            id: 'alianca_colheita',
            nome: 'Aliança: colheita comum',
            valor: (s)=>.02 * (s.ally?.[1] || 0)
        },
        {
            id: 'equipamento',
            nome: 'Equipamento',
            valor: (s)=>gearBonus(s, 2)
        },
        {
            id: 'bonus_producao',
            nome: 'Bênção da Colheita (temporário)',
            valor: (s)=>buffBonus(s, 'producao')
        }
    ],
    ataque: [
        {
            id: 'cargo_real',
            nome: 'Cargo na corte',
            valor: (s)=>royalAttack(s)
        },
        {
            id: 'pesquisa_doutrina',
            nome: 'Pesquisa de doutrina',
            valor: (s)=>doctrineBonus(s.tech[2])
        },
        {
            id: 'alianca_guerra',
            nome: 'Aliança: doutrina de guerra',
            valor: (s)=>.01 * (s.ally?.[0] || 0)
        },
        {
            id: 'equipamento',
            nome: 'Equipamento',
            valor: (s)=>gearBonus(s, 0)
        },
        {
            id: 'bonus_ataque',
            nome: 'Estandarte de Guerra (temporário)',
            valor: (s)=>buffBonus(s, 'ataque')
        },
        {
            id: 'comandante_lia',
            nome: 'Lia no comando da marcha',
            valor: (s, j)=>j?.q === 'Lia' ? skill(s, 0) : 0
        }
    ],
    defesa: [
        {
            id: 'cargo_real',
            nome: 'Cargo na corte',
            valor: (s)=>royalDefense(s)
        },
        {
            id: 'pesquisa_doutrina',
            nome: 'Pesquisa de doutrina',
            valor: (s)=>doctrineBonus(s.tech[2])
        },
        {
            id: 'alianca_guerra',
            nome: 'Aliança: doutrina de guerra',
            valor: (s)=>.01 * (s.ally?.[0] || 0)
        },
        {
            id: 'equipamento',
            nome: 'Equipamento',
            valor: (s)=>gearBonus(s, 1)
        },
        {
            id: 'bonus_defesa',
            nome: 'Juramento da Guarda (temporário)',
            valor: (s, c)=>buffBonus(s, 'defesa', c?.at)
        },
        {
            id: 'comandante_iris',
            nome: 'Iris na defesa (quando em casa)',
            valor: (s)=>s.jobs.some((j)=>j.q === officers[2]) ? 0 : skill(s, 2)
        }
    ]
};
function buffBonus(s, k, at = s.t) {
    return (s.buffs?.[k] || 0) > at ? RULES.bonus[k].pct : 0;
}
function validBuffs(s) {
    const b = s.buffs;
    return b === undefined || !!b && typeof b === 'object' && !Array.isArray(b) && Object.entries(b).every(([k, v])=>Object.hasOwn(RULES.bonus, k) && Number.isSafeInteger(v) && Number(v) >= 0 && Number(v) <= s.t + RULES.bonus[k].tetoHoras * 3600000);
}
const royalTimeFactor = (s, kind)=>royalActive(s) && s.royalRole === ({
        march: 1,
        train: 2,
        build: 3,
        tech: 4
    })[kind] ? .9 : 1;
const FATORES = {
    carga: [
        {
            id: 'cargo_real',
            nome: 'Cargo na corte',
            fator: (s)=>royalCargo(s)
        },
        {
            id: 'pesquisa_logistica',
            nome: 'Pesquisa de logística',
            fator: (s)=>1 + .05 * logisticsExtra(s.tech[0])
        },
        {
            id: 'equipamento',
            nome: 'Equipamento',
            fator: (s)=>1 + gearBonus(s, 3)
        },
        {
            id: 'comandante_breno',
            nome: 'Breno no comando da marcha',
            fator: (s, j)=>j?.q === 'Breno' ? 1 + skill(s, 1) * 3 : 1
        }
    ]
};
const TEMPOS = {
    build: 'Obra',
    tech: 'Pesquisa',
    train: 'Treino',
    march: 'Marcha',
    heal: 'Cura'
};
function modifierSum(s, chave, ctx) {
    return SOMAS[chave].reduce((a, m)=>a + m.valor(s, ctx), 0);
}
function modifierApply(s, chave, base, ctx) {
    return FATORES[chave].reduce((v, m)=>v * m.fator(s, ctx), base);
}
function modifierTime(s, kind, sec) {
    if (!(sec > 0)) return sec;
    sec = Math.max(1, Math.ceil(sec * studyFactor(s, kind)));
    const real = royalTimeFactor(s, kind);
    return real < 1 ? Math.max(1, Math.ceil(sec * real)) : sec;
}
function activeModifiers(s) {
    const out = [];
    const add = (alvo, id, nome, v)=>{
        if (Math.abs(v) > 1e-9) out.push({
            alvo,
            id,
            nome,
            pct: Math.round(v * 1000) / 10
        });
    };
    for (const [chave, alvo] of [
        [
            'producao',
            'Produção'
        ],
        [
            'ataque',
            'Ataque'
        ],
        [
            'defesa',
            'Defesa'
        ]
    ])for (const m of SOMAS[chave])add(alvo, m.id, m.nome, m.valor(s));
    for (const m of FATORES.carga)add('Carga das marchas', m.id, m.nome, m.fator(s) - 1);
    for(const kind in TEMPOS){
        add('Tempo de ' + TEMPOS[kind].toLowerCase(), 'pesquisa_' + kind, 'Estudos da Academia', studyFactor(s, kind) - 1);
        add('Tempo de ' + TEMPOS[kind].toLowerCase(), 'cargo_real', 'Cargo na corte', royalTimeFactor(s, kind) - 1);
    }
    return out;
}
const TIER_LEVELS = [
    1,
    4,
    7,
    10,
    13,
    16,
    19,
    22,
    26,
    30
];
const MAX_TIER = TIER_LEVELS.length;
const BASE_TIERS = [
    1,
    1,
    1,
    1
];
const tierPower = (t)=>1 + .12 * ((t || 1) - 1);
const tierPrice = (t)=>RULES.tropa.precoDegrau[(t || 1) - 1] ?? RULES.tropa.precoDegrau.at(-1);
const tierUnlocked = (l)=>TIER_LEVELS.filter((x)=>x <= l).length;
const tierOf = (s, u)=>s.tier?.[u] || 1;
const BRANCH_LEVEL = 7;
const BRANCHES = [
    [
        {
            nome: 'Sem especialização',
            m: [
                1,
                1,
                1
            ]
        },
        {
            nome: 'Guardas',
            m: [
                .9,
                1.2,
                1.05
            ]
        },
        {
            nome: 'Espadachins',
            m: [
                1.12,
                .85,
                1
            ]
        }
    ],
    [
        {
            nome: 'Sem especialização',
            m: [
                1,
                1,
                1
            ]
        },
        {
            nome: 'Arqueiros longos',
            m: [
                1.1,
                1,
                .92
            ]
        },
        {
            nome: 'Besteiros',
            m: [
                .95,
                1.15,
                1.03
            ]
        }
    ],
    [
        {
            nome: 'Sem especialização',
            m: [
                1,
                1,
                1
            ]
        },
        {
            nome: 'Cavaleiros de choque',
            m: [
                1.1,
                .9,
                1
            ]
        },
        {
            nome: 'Arqueiros a cavalo',
            m: [
                1.04,
                1.1,
                .92
            ]
        }
    ]
];
const branchOf = (s, u)=>s.branch?.[u] || 0;
const combatKit = (s)=>({
        tier: (s.tier || BASE_TIERS).slice(),
        branch: (s.branch || [
            0,
            0,
            0
        ]).slice(),
        mast: [
            0,
            1,
            2,
            3
        ].map((u)=>s.tech?.[10 + u] || 0)
    });
function kitPower(kit, u, stat) {
    const tier = Array.isArray(kit) ? kit : kit?.tier, branch = Array.isArray(kit) ? 0 : kit?.branch?.[u] || 0;
    const mast = stat === 1 || Array.isArray(kit) ? 1 : 1 + RULES.maestria.porNivel * (kit?.mast?.[u] || 0);
    return tierPower(tier?.[u]) * (BRANCHES[u]?.[branch]?.m[stat] ?? 1) * mast;
}
const unitStats = (s, u)=>[
        0,
        1,
        2
    ].map((k)=>Math.round(stats[u][k] * kitPower(combatKit(s), u, k) * 10) / 10);
function militaryLedger(s) {
    return [
        0,
        1,
        2,
        3
    ].map((u)=>{
        let queued = 0, away = 0, healing = 0;
        for (const j of s.jobs){
            if (j.kind === 'train') queued += j.a?.[u] || 0;
            else if (j.kind === 'heal') healing += j.a?.[u] || 0;
            else if (j.p) {
                away += j.a?.[u] || 0;
                healing += j.wounds?.[u] || 0;
            }
        }
        const home = s.army[u], hurt = s.hurt[u] + healing;
        return {
            u,
            tier: tierOf(s, u),
            home,
            away,
            hurt,
            queued,
            total: home + away + hurt + queued,
            dead: s.dead[u]
        };
    });
}
function promotionPlan(s, u) {
    const tier = tierOf(s, u), level = s.levels[schools[u]] || 0, owned = militaryLedger(s)[u].total;
    const need = tier < MAX_TIER ? TIER_LEVELS[tier] : 0;
    const cost = tier < MAX_TIER ? payable(s, TRAIN_COST[u]).map((v)=>Math.ceil(v * (owned + 50) * Math.max(.5 * tier, tierPrice(tier + 1) - tierPrice(tier)))) : zero();
    const busy = classBusy(s, u);
    const block = tier >= MAX_TIER ? 'Degrau máximo' : level < need ? 'Requer ' + names[schools[u]] + ' ' + need : busy ? 'Aguarde treino, cura e marchas desta classe' : '';
    return {
        tier,
        next: tier < MAX_TIER ? tier + 1 : tier,
        need,
        cost,
        block
    };
}
function classBusy(s, u) {
    return s.jobs.some((j)=>(j.a?.[u] || 0) > 0 || (j.wounds?.[u] || 0) > 0);
}
function branchPlan(s, u, b) {
    const level = s.levels[schools[u]] || 0, owned = militaryLedger(s)[u].total;
    const cost = payable(s, TRAIN_COST[u]).map((v)=>Math.ceil(v * (owned + 50) * .4 * tierOf(s, u)));
    const block = !BRANCHES[u]?.[b] || !b ? 'Especialização inexistente' : b === branchOf(s, u) ? 'Em uso' : level < BRANCH_LEVEL ? 'Requer ' + names[schools[u]] + ' ' + BRANCH_LEVEL : classBusy(s, u) ? 'Aguarde treino, cura e marchas desta classe' : '';
    return {
        cost,
        block
    };
}
const COMBATE = RULES.combate;
const TRAP_DAMAGE = COMBATE.armadilhaDano;
const TRAPS_PER_WALL = COMBATE.armadilhasPorMuro;
const TRAP_COST = COMBATE.armadilhaCusto, TRAP_SECONDS = COMBATE.armadilhaSegundos;
const trapCapacity = (s)=>Math.floor(TRAPS_PER_WALL * (s.levels[12] || 0) * (1 + 0.05 * (s.tech?.[9] || 0)));
function trapPlan(s, n) {
    return {
        cost: payable(s, TRAP_COST).map((v)=>v * n),
        sec: royalTime(s, 'build', n * TRAP_SECONDS)
    };
}
const COUNTER_BONUS = [
    0,
    1,
    2,
    3
].map((i)=>COMBATE.contra[i] < 0 ? COMBATE.cercoContraMuro : COMBATE.bonusContra[i]);
function fight(a, b, bonus = 0, wall = 0, defense = 0, formation = 0, defenderFormation = 0, tiers = BASE_TIERS, defenderTiers = BASE_TIERS, traps = 0) {
    const power = [
        tiers,
        defenderTiers
    ].map((kit)=>[
            0,
            1,
            2
        ].map((stat)=>[
                0,
                1,
                2,
                3
            ].map((i)=>kitPower(kit, i, stat))));
    const fs = [
        activeFormation(a, formation),
        activeFormation(b, defenderFormation)
    ];
    let hp = [
        a,
        b
    ].map((ar, k)=>ar.map((n, i)=>n * stats[i][2] * power[k][2][i])), rounds = 0;
    const armadas = Math.max(0, traps), desarmadas = Math.min(armadas, a[3] || 0);
    let pool = Math.min((armadas - desarmadas) * TRAP_DAMAGE, sum(hp[0]) * COMBATE.armadilhaTeto), dealt = 0;
    for (const j of [
        0,
        2,
        1,
        3
    ]){
        const hit = Math.min(pool, hp[0][j]);
        hp[0][j] -= hit;
        pool -= hit;
        dealt += hit;
    }
    const trapped = Math.ceil(dealt / TRAP_DAMAGE) + desarmadas, log = [];
    const count = (h, k)=>h.map((v, i)=>Math.ceil(v / (stats[i][2] * power[k][2][i]) - 1e-9));
    const muro = 1 + Math.min(COMBATE.muroMaximo, Math.max(0, wall) * COMBATE.muroPorPonto);
    while(rounds < COMBATE.rodadas && hp.every((h)=>sum(h) > 0)){
        let next = hp.map((h)=>h.slice());
        rounds++;
        hp.forEach((h, k)=>{
            const alvo = hp[1 - k];
            count(h, k).forEach((n, i)=>{
                if (!n) return;
                const peso = [
                    0,
                    1,
                    2,
                    3
                ].map((j)=>alvo[j] > 0 ? COMBATE.preferencia[i][j] * alvo[j] : 0), total = sum(peso);
                if (!total) return;
                const base = n * stats[i][0] * power[k][0][i] * (1 + (k ? defense : bonus)) * 10 * formationDamage(fs[k], i, k ? 0 : wall) / (k || i === 3 ? 1 : muro);
                let feito = 0, principal = 0;
                for(let j = 0; j < 4; j++){
                    if (!peso[j]) continue;
                    const adv = COMBATE.contra[i] === j || i === 3 && wall > 0 && k === 0;
                    const dano = Math.floor(base * (1 + (adv ? COUNTER_BONUS[i] : 0)) * formationReceived(fs[1 - k], j) * (peso[j] / total) / (10 + stats[j][1] * power[1 - k][1][j]));
                    next[1 - k][j] = Math.max(0, next[1 - k][j] - dano);
                    feito += dano;
                    if (peso[j] > peso[principal]) principal = j;
                }
                if (!feito) next[1 - k][principal] = Math.max(0, next[1 - k][principal] - 1);
            });
        });
        hp = next;
        log.push([
            sum(count(hp[0], 0)),
            sum(count(hp[1], 1))
        ]);
    }
    return {
        win: !sum(hp[1]) && sum(hp[0]) > 0,
        left: count(hp[0], 0),
        enemy: count(hp[1], 1),
        rounds,
        formation: fs[0],
        defenderFormation: fs[1],
        trapped,
        log
    };
}
const PERSONALITIES = [
    {
        id: 'mercador',
        nome: 'Mercador',
        texto: 'Investe em economia e coleta; não saqueia.',
        ramos: [
            1,
            2,
            2
        ],
        armadilhas: .5
    },
    {
        id: 'guardiao',
        nome: 'Guardião',
        texto: 'Mantém um exército maior e muitas armadilhas; não saqueia.',
        ramos: [
            1,
            2,
            0
        ],
        armadilhas: 1
    },
    {
        id: 'conquistador',
        nome: 'Conquistador',
        texto: 'Disputa fortes e ataca vizinhos.',
        ramos: [
            2,
            1,
            1
        ],
        armadilhas: .5
    },
    {
        id: 'saqueador',
        nome: 'Saqueador',
        texto: 'Prefere saques e ofensiva.',
        ramos: [
            2,
            1,
            1
        ],
        armadilhas: .3
    }
];
const personalityAt = (i)=>PERSONALITIES[(i % 4 + 4) % 4];
function personalityOf(w, b) {
    const i = w.bots.indexOf(b);
    return i < 0 ? null : personalityAt(i);
}
const MARCH_STATES = {
    reuniao: 'Reunião',
    indo: 'Indo ao destino',
    coletando: 'Coletando recursos',
    posicao: 'Reforço em posição',
    capital: 'Domínio da capital',
    guerra: 'Reunião de guerra',
    voltando: 'Voltando',
    combate: 'Em combate'
};
function marchState(s, j) {
    if (![
        'out',
        'hold',
        'back'
    ].includes(j.kind)) return null;
    if (j.kind === 'hold') return j.action === 'rally' ? 'guerra' : j.action === 'gather' ? 'coletando' : j.action === 'assist' ? 'posicao' : 'capital';
    if (j.start > s.t) return j.alvo && j.kind === 'back' ? 'combate' : 'reuniao';
    return j.kind === 'out' ? 'indo' : 'voltando';
}
function pactTerms(w, b, d) {
    const nome = personalityOf(w, d)?.nome || '', cost = [
        0,
        120,
        0,
        25
    ];
    if (standingOf(d, w.t) <= -30) return {
        cost,
        motivo: 'Relação hostil: este reino não negocia agora.',
        nota: ''
    };
    if (nome === 'Mercador') return {
        cost: [
            0,
            60,
            0,
            15
        ],
        motivo: '',
        nota: 'O Mercador aceita por menos.'
    };
    if (nome === 'Saqueador') return {
        cost: [
            0,
            240,
            0,
            50
        ],
        motivo: '',
        nota: 'O Saqueador cobra o dobro.'
    };
    if (nome === 'Conquistador' && sum(d.army) > sum(b.army) * 1.5) return {
        cost,
        motivo: 'O Conquistador não negocia com um exército muito menor que o dele.',
        nota: ''
    };
    return {
        cost,
        motivo: '',
        nota: ''
    };
}
const GRUDGE_MS = PVP.rancorMs;
const holdsGrudge = (bot, d, t)=>!!bot.grudge && bot.grudge.until > t && same(bot.grudge.p, d.base);
const SPURN_MS = PVP.desprezoMs;
const spurned = (b, d, t)=>!!b.spurned?.some((x)=>x.until > t && same(x.p, d.base));
function spurn(b, p, t, ms = SPURN_MS) {
    b.spurned = [
        {
            p: p.slice(),
            until: t + ms
        },
        ...(b.spurned || []).filter((x)=>x.until > t && !same(x.p, p))
    ].slice(0, 8);
}
function botTarget(w, b, i, cities) {
    const vinganca = cities.find((d)=>holdsGrudge(b, d, w.t));
    if (vinganca) return vinganca;
    const inimigo = cities.find((d)=>b.wars?.includes(d.region.clan));
    if (inimigo) return inimigo;
    const perto = cities.slice().sort((a, c)=>distance(a.base, b.base) - distance(c.base, b.base));
    const nome = personalityAt(i).nome;
    if (cities.includes(w) && standingOf(b, w.t) <= -30) return w;
    if (nome === 'Conquistador' && cities.includes(w)) return w;
    if (nome === 'Saqueador') {
        const exposto = (d)=>sum(d.r.map((v)=>Math.max(0, v - reserve(d))));
        return perto.sort((a, c)=>exposto(c) - exposto(a))[0];
    }
    return perto[0];
}
const RESEARCH_PLAN = {
    Mercador: [
        1,
        8,
        0,
        3,
        6,
        7,
        15,
        14,
        10,
        11,
        12,
        13
    ],
    Guardião: [
        2,
        9,
        5,
        1,
        8,
        3,
        14,
        11,
        13,
        10,
        12,
        15
    ],
    Conquistador: [
        2,
        4,
        0,
        7,
        5,
        1,
        10,
        12,
        11,
        13,
        15,
        14
    ],
    Saqueador: [
        0,
        7,
        2,
        4,
        1,
        3,
        12,
        10,
        15,
        11,
        13,
        14
    ]
};
function nextResearch(b, i) {
    for (let k of RESEARCH_PLAN[personalityAt(i).nome]){
        for(let n = 0; n < 4; n++){
            const need = researchMissing(b, k)[0];
            if (!need) break;
            k = need[0];
        }
        if (b.tech[k] < researchLimit(b, k) && !researchMissing(b, k).length) return k;
    }
    return -1;
}
function standingOf(b, t) {
    const s = b.standing;
    if (!s) return 0;
    const faded = Math.max(0, Math.abs(s.v) - Math.floor((t - s.t) / 3600000));
    return Math.sign(s.v) * faded;
}
function shiftStanding(b, t, delta) {
    b.standing = {
        v: Math.max(-100, Math.min(100, standingOf(b, t) + delta)),
        t
    };
}
const relationName = (v)=>v <= -30 ? 'Hostil' : v >= 20 ? 'Amistosa' : 'Neutra';
function addClash(b, t, texto) {
    b.clashes = [
        {
            t,
            texto
        },
        ...b.clashes || []
    ].slice(0, 5);
}
function goalOf(w, b) {
    if (rate(b, 1) < upkeepPerHour(b) * 1.25) return 'Garantir comida para o exército';
    if (b.region.breach) return 'Reparar a muralha';
    if (sum(b.hurt) > sum(b.army) * .3) return 'Recuperar os feridos';
    if (b.grudge?.until > w.t) return 'Revidar um ataque';
    return [
        'Enriquecer e negociar',
        'Fortalecer a defesa',
        'Conquistar fortalezas',
        'Buscar saques'
    ][w.bots.indexOf(b) % 4];
}
const recovering = (b)=>sum(b.hurt) > sum(b.army) * .3 || b.region.breach > 0;
const SPY_FRESH_MS = PVP.espiaoValidoMs;
const RAID_SHARE = PVP.parcelaSaque;
function raidAssessment(w, b, i, spy) {
    const a = botMarchArmy(b, RAID_SHARE), intel = spy.intel || {};
    const r = fight(a, spy.guard, attackSkill(b), Math.ceil((spy.fort || 0) / 40), intel.defense || 0, activeFormation(a, 1), intel.formation || 0, combatKit(b), intel.tiers || BASE_TIERS, intel.traps || 0);
    const perdas = sum(a) ? 1 - sum(r.left) / sum(a) : 1, saque = sum(intel.loot || []);
    const ousado = personalityAt(i).nome === 'Conquistador';
    return {
        win: r.win,
        perdas,
        saque,
        vale: r.win && perdas <= (ousado ? .65 : .4) && (ousado || saque >= 100)
    };
}
let turnSpan = 1;
const slotDue = (phase, mod, rest)=>{
    for(let k = 0; k < Math.min(turnSpan, mod); k++)if (((phase - k) % mod + mod) % mod === rest) return true;
    return false;
};
function botAwake(w, i, t) {
    const n = Math.floor((t - w.start) / 900000), cada = PVP.ritmo[Math.floor(i / 4) % PVP.ritmo.length];
    return n <= 0 || n % cada === i % cada;
}
function requestReinforcement(w, alvo, ataque) {
    if (alvo === w || alvo.human || alvo.region.clan < 0 || !alvo.levels[13] || stationed(w, alvo).length) return false;
    for (const amigo of w.bots){
        if (amigo === alvo || amigo.human || !allied(amigo, alvo) || amigo.army[0] < 40 || amigo.jobs.some((j)=>j.p)) continue;
        const a = [
            Math.min(Math.floor(amigo.army[0] * .25), marchSize(amigo)),
            0,
            0,
            0
        ];
        const chegada = w.t + marchSeconds(w, amigo, alvo.base, a) * 1000;
        if (!sum(a) || chegada >= ataque.end || ataque.end > chegada + 600000) continue;
        try {
            act(amigo, 'march', {
                p: alvo.base,
                a,
                action: 'assist'
            }, w);
            return true;
        } catch  {}
    }
    return false;
}
const OFFER_MS = 3600000;
function proposePact(w, b, i) {
    if (w.human || i % 4 > 1 || !b.levels[14] || allied(w, b) || standingOf(b, w.t) < 0 || distance(w.base, b.base) >= 24) return false;
    if (!slotDue(Math.floor((w.t - w.start) / 900000), 8, (i + 1) % 8)) return false;
    if (w.estates.treaty?.until > w.t || b.estates.treaty?.until > w.t) return false;
    const vivos = (w.offers || []).filter((o)=>o.until > w.t);
    if (vivos.length >= 2 || vivos.some((o)=>same(o.p, b.base)) || ![
        0,
        120,
        0,
        25
    ].every((v, k)=>b.r[k] >= v)) return false;
    w.offers = [
        ...vivos,
        {
            p: b.base.slice(),
            until: w.t + OFFER_MS
        }
    ];
    inform(w, w.t, 'Proposta de pacto', b.base.slice());
    return true;
}
function answerOffer(w, b, p, accept) {
    const oferta = (w.offers || []).find((o)=>same(o.p, p) && o.until > w.t);
    check(oferta, 'OFFER_EXPIRED');
    const d = w.bots.find((x)=>same(x.base, p));
    check(d && b === w, 'INVALID');
    if (accept) {
        check(![
            d,
            b
        ].some((x)=>x.estates.treaty?.until > w.t) && !allied(b, d), 'TREATY');
        check(![
            d,
            b
        ].some((x)=>x.jobs.some((j)=>hostile(j.action) && j.kind === 'out' && same(j.p, x === b ? d.base : b.base))), 'TREATY');
        spend(d, [
            0,
            120,
            0,
            25
        ], 'Tratado');
        const until = w.t + 1800000 * d.levels[14];
        b.estates.treaty = {
            p: d.base.slice(),
            until
        };
        d.estates.treaty = {
            p: b.base.slice(),
            until
        };
        shiftStanding(d, w.t, 15);
        d.v++;
    } else shiftStanding(d, w.t, -5);
    w.offers = w.offers.filter((o)=>o !== oferta);
}
function pveWorth(w, b, p, k) {
    const a = botMarchArmy(b, .85), guard = k === 5 ? fortGuard(w, p) : challengeGuard(p, 0);
    if (!sum(a)) return false;
    const r = fight(a, guard, attackSkill(b), k === 5 ? 5 : 0, 0, activeFormation(a, 1), 0, combatKit(b));
    return r.win && sum(r.left) >= sum(a) * .7;
}
const recruitBatch = (b, u, alvo)=>Math.min(trainingLimit(b, u), armySpace(b), Math.max(0, alvo - sum(b.army)));
function recruitOrder(b, u, alvo, reserva) {
    for(let n = recruitBatch(b, u, alvo); n > 0; n = n > 10 ? Math.floor(n / 2) : 0)if (train(b, u, n).cost.every((v, k)=>v <= Math.max(b.r[k] - reserva[k], b.r[k] * .25))) return n;
    return 0;
}
const ARMY_SHARE = {
    Mercador: .2,
    Guardião: .4,
    Conquistador: .45,
    Saqueador: .35
};
const armyFloor = (b, i)=>Math.max(i % 4 === 1 ? 120 : 60, b.levels[0] * 25);
function armyGoal(b, i) {
    const ritmo = Math.min(1, Math.max(0, (b.levels[0] - 8) / 6));
    const sustento = Math.floor(rate(b, 1) * .7 / BALANCE.upkeep[0]);
    const desejado = Math.floor(armyCapacity(b) * ARMY_SHARE[personalityAt(i).nome] * ritmo);
    return Math.min(armyCapacity(b), Math.max(armyFloor(b, i), Math.min(desejado, sustento)));
}
const PAYBACK_HOURS = 240;
function bestProducer(b, kinds) {
    let best = null;
    for (const k of kinds)for (const i of PRODUCER_SLOTS[k]){
        const l = b.levels[i];
        if (l >= b.levels[0] || castleLock(b, i)) continue;
        const d = plan(b, i);
        if (d.req.length || d.cost.some((v, r)=>v > b.r[r])) continue;
        const ganho = unitRate(typeOf(i), l + 1) - unitRate(typeOf(i), l);
        if (!(ganho > 0)) continue;
        const horas = sum(d.cost) / ganho;
        if (horas <= PAYBACK_HOURS && (!best || horas < best.horas)) best = {
            i,
            horas
        };
    }
    return best;
}
const ownerVerifier = "d7731ae220fcf245d5203ac6e50ae570f88427a9972dd307fd326c7846a4afda";
const ownerSessionMs = 15 * 60 * 1000;
async function verifyOwnerKey(key) {
    if (typeof key !== "string" || key.length > 128) return false;
    const bits = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("coroas-owner-v1:" + key.trim()));
    return Array.from(new Uint8Array(bits), (b)=>b.toString(16).padStart(2, "0")).join("") === ownerVerifier;
}
const DEV_TOOLS = {
    habilitado: true
};
const auditLimit = 150;
function validAudit(s) {
    return Array.isArray(s.audit) && s.audit.length <= auditLimit && s.audit.every((x)=>x && Number.isSafeInteger(x.t) && Number.isSafeInteger(x.target) && x.target >= 0 && x.target < 13 && typeof x.action === 'string' && x.action.length < 30 && typeof x.detail === 'string' && x.detail.length <= 200);
}
function adminOrder(w, payload) {
    check(DEV_TOOLS.habilitado, 'FORBIDDEN');
    const { target, action, i, n, item } = payload || {};
    const all = governors(w);
    check(Number.isSafeInteger(target) && target >= 0 && target < all.length, 'INVALID');
    const b = all[target];
    const integer = (v, min, max)=>Number.isSafeInteger(v) && v >= min && v <= max;
    const index = (v, max)=>integer(v, 0, max - 1);
    let detail = '';
    switch(action){
        case 'advanceTime':
            {
                check(integer(n, 1, RULES.mundo.avancoMaximoMs / 60000), 'INVALID');
                const ms = n * 60000;
                w.clockOffset = (w.clockOffset || 0) + ms;
                simulate(w, w.t + ms);
                detail = 'Tempo avançado: ' + (n % 1440 === 0 ? n / 1440 + ' d' : n % 60 === 0 ? n / 60 + ' h' : n + ' min');
                break;
            }
        case 'allItems':
            check(integer(n, 1, 1000), 'INVALID');
            for (const d of itemCatalog)check(itemCount(b, d.id) + n <= itemLimit, 'ITEM_LIMIT');
            for (const d of itemCatalog)modifyItem(b, d.id, n);
            detail = 'Todos os ' + itemCatalog.length + ' itens +' + n + ' de cada';
            break;
        case 'allResources':
            check(integer(n, 1, 100000), 'INVALID');
            check(b.pending.every((v)=>v <= Number.MAX_SAFE_INTEGER - n), 'ITEM_LIMIT');
            credit(b, [
                n,
                n,
                n,
                n
            ], 'Área do desenvolvedor');
            detail = 'Todos os recursos +' + n + ' de cada';
            break;
        case 'resource':
            {
                check(index(i, 4) && integer(n, -100000, 100000) && n !== 0, 'INVALID');
                let d = zero();
                if (n > 0) {
                    d[i] = n;
                    credit(b, d, 'Administração');
                } else {
                    check(b.r[i] + b.pending[i] >= -n, 'INSUFFICIENT_RESOURCES');
                    d[i] = -Math.min(-n, b.r[i]);
                    book(b, d, 'Administração');
                    b.pending[i] -= -n + d[i];
                }
                detail = goods[i] + ' ' + (n > 0 ? '+' : '') + n;
                break;
            }
        case 'item':
            check(typeof item === 'string' && Object.hasOwn(itemsById, item) && integer(n, -10000, 10000) && n !== 0, 'INVALID');
            modifyItem(b, item, n);
            detail = itemsById[item].name + ' ' + (n > 0 ? '+' : '') + n;
            break;
        case 'troops':
            check(index(i, 4) && integer(n, -100000, 100000) && n !== 0 && b.army[i] + n >= 0 && b.army[i] + n <= 1000000, 'INVALID');
            b.army[i] += n;
            detail = units[i] + ' ' + (n > 0 ? '+' : '') + n;
            break;
        case 'building':
            check(index(i, names.length) && integer(n, 1, MAX_LEVEL) && n > b.levels[i] && (!i || n <= b.levels[0]), 'REQUIREMENT');
            check(i < 16 || b.levels[0] >= UNLOCKS[i].nivel, 'REQUIREMENT');
            check(!b.jobs.some((j)=>j.kind === 'build' && j.i === i), 'QUEUE_BUSY');
            if (b.layout && !b.levels[i]) {
                let p = suggestParcel(b, i);
                check(p !== null, 'PARCEL');
                b.layout[i] = p;
            }
            b.levels[i] = n;
            detail = names[i] + ' → Nv. ' + n;
            break;
        case 'complete':
            check(b.jobs.some((j)=>[
                    'build',
                    'train',
                    'tech',
                    'heal'
                ].includes(j.kind)), 'EMPTY');
            b.jobs.filter((j)=>[
                    'build',
                    'train',
                    'tech',
                    'heal'
                ].includes(j.kind)).forEach((j)=>j.end = b.t);
            advance(b, b.t, w);
            detail = 'Filas internas concluídas';
            break;
        case 'shield':
            check(integer(n, 0, 72), 'INVALID');
            b.region.shield = n ? b.t + n * 3600000 : 0;
            detail = 'Proteção: ' + n + ' h';
            break;
        case 'repair':
            check(b.region.breach > 0, 'EMPTY');
            b.region.breach = 0;
            muroPronto(b);
            detail = 'Muro reparado';
            break;
        case 'heal':
            check(sum(b.hurt) > 0, 'EMPTY');
            b.hurt.forEach((v, k)=>{
                b.army[k] += v;
                b.healed += v;
            });
            b.hurt = zero();
            detail = 'Soldados feridos recuperados';
            break;
        case 'xp':
            check(index(i, 3) && integer(n, -10000, 10000) && n !== 0 && b.region.xp[i] + n >= 0, 'INVALID');
            b.region.xp[i] += n;
            detail = officers[i] + ' XP ' + (n > 0 ? '+' : '') + n;
            break;
        case 'research':
            check(index(i, 3) && integer(n, 0, researchLimit(b, i)) && !b.jobs.some((j)=>j.kind === 'tech' && j.i === i), 'REQUIREMENT');
            b.tech[i] = n;
            detail = research[i] + ' → ' + n;
            break;
        default:
            throw Error('INVALID');
    }
    b.v++;
    if (b !== w) w.v++;
    w.audit.unshift({
        t: w.t,
        target,
        action,
        detail
    });
    w.audit = w.audit.slice(0, auditLimit);
    return detail;
}
function adminOverview(w, remote = false) {
    return {
        now: w.t,
        offset: w.clockOffset || 0,
        players: governors(w).map((b, i)=>({
                id: i,
                name: b.cityName || (i === 0 ? 'Valedouro' : remote && i === 1 ? 'Altamar' : rivals[i - 1] + ' · IA'),
                levels: b.levels.slice(),
                resources: b.r.slice(),
                pending: b.pending.slice(),
                troops: b.army.slice(),
                hurt: b.hurt.slice(),
                tech: b.tech.slice(),
                xp: b.region.xp.slice(),
                shield: b.region.shield,
                breach: b.region.breach,
                jobs: b.jobs.length,
                storage: cap(b),
                armyCapacity: armyCapacity(b),
                power: power(b),
                lordLevel: lordLevel(b),
                base: b.base.slice(),
                gear: b.region.gear.slice(),
                inventory: Object.fromEntries(itemCatalog.map((x)=>[
                        x.id,
                        itemCount(b, x.id)
                    ]))
            })),
        audit: w.audit.slice(0, 30),
        t: w.t
    };
}
function mix(...n) {
    let h = 2166136261;
    for (const x of n){
        h ^= x >>> 0;
        h = Math.imul(h, 16777619);
        h ^= h >>> 13;
        h = Math.imul(h, 1540483477);
    }
    return (h ^ h >>> 15) >>> 0;
}
const gameDay = (t)=>Math.floor(t / day);
const FEITOS = [
    'treino',
    'cura',
    'obras',
    'pesquisa',
    'coleta',
    'vitorias',
    'abates',
    'comercio',
    'guerra'
];
function rollDaily(s) {
    if (!s.stats) s.stats = {};
    const d = gameDay(s.t);
    if (!s.daily || s.daily.day !== d) s.daily = {
        day: d,
        castle: s.levels[0],
        base: {
            ...s.stats
        },
        claimed: []
    };
    return s.daily;
}
function bump(s, k, n) {
    if (!Number.isFinite(n) || n <= 0) return;
    rollDaily(s);
    s.stats[k] = Math.min(Number.MAX_SAFE_INTEGER, (s.stats[k] || 0) + Math.floor(n));
}
function validStructures(s) {
    const nat = (n)=>Number.isSafeInteger(n) && n >= 0, rec = (o)=>!!o && typeof o === 'object' && Object.values(o).every(nat);
    if (s.stats !== undefined && !rec(s.stats)) return false;
    if (s.fame !== undefined && !validFame(s.fame)) return false;
    if (s.daily !== undefined && !(nat(s.daily.day) && nat(s.daily.castle) && rec(s.daily.base) && Array.isArray(s.daily.claimed) && s.daily.claimed.every(nat))) return false;
    if (s.well !== undefined && !(nat(s.well.day) && nat(s.well.free) && nat(s.well.paid) && nat(s.well.total))) return false;
    const r = s.region;
    if (r.trade !== undefined && !(Array.isArray(r.trade) && r.trade.length <= 20 && r.trade.every((x)=>nat(x.t) && Array.isArray(x.v) && x.v.length === 4 && x.v.every(nat)))) return false;
    if (r.market !== undefined && !rec(r.market)) return false;
    return true;
}
function marketInfo(s) {
    const m = RULES.mercado, l = s.levels[MERCADO] || 0, d = gameDay(s.t), r = s.region.market;
    const capacidade = m.capacidade * l * l, limite = capacidade * m.enviosPorDia;
    const enviado = r && r.sentDay === d ? r.sent : 0;
    return {
        nivel: l,
        capacidade,
        taxa: Math.max(m.taxaMinima, m.taxaInicial - m.taxaPorNivel * l),
        limiteDia: limite,
        enviadoHoje: enviado,
        restante: Math.max(0, limite - enviado)
    };
}
function trocaInfo(s) {
    const m = RULES.mercado.troca, l = s.levels[MERCADO] || 0, d = gameDay(s.t), r = s.region.market, limite = m.limitePorNivel * l * l;
    return {
        nivel: l,
        taxa: Math.max(m.taxaMinima, m.taxaInicial - m.taxaPorNivel * l),
        limite,
        restante: Math.max(0, limite - (r && r.swapDay === d ? r.swap : 0))
    };
}
function trocaPlano(s, de, para, n) {
    const m = RULES.mercado.troca, i = trocaInfo(s), valor = n * m.valor[de];
    return {
        ...i,
        valor,
        recebe: Math.floor(valor * (1 - i.taxa) / m.valor[para]),
        maximo: Math.min(s.r[de], Math.floor(i.restante / m.valor[de]))
    };
}
function trocar(s, de, para, n) {
    check(Number.isInteger(de) && Number.isInteger(para) && de >= 0 && de < 4 && para >= 0 && para < 4 && de !== para && Number.isSafeInteger(n) && n > 0, 'INVALID');
    check(s.levels[MERCADO] > 0, 'REQUIREMENT');
    check(n <= s.r[de], 'INSUFFICIENT_RESOURCES');
    const p = trocaPlano(s, de, para, n);
    check(p.valor <= p.restante, 'MARKET_LIMIT');
    check(p.recebe > 0, 'INVALID');
    const paga = zero(), ganha = zero();
    paga[de] = -n;
    ganha[para] = p.recebe;
    book(s, paga, 'Mercado · troca');
    s.region.market = {
        ...s.region.market || {},
        swapDay: gameDay(s.t),
        swap: p.limite - p.restante + p.valor
    };
    credit(s, ganha, 'Mercado · troca');
}
function receiveLimit(s) {
    const d = gameDay(s.t), r = s.region.market, limite = RULES.mercado.recebimentoPorCastelo * s.levels[0] ** 2;
    return Math.max(0, limite - (r && r.recvDay === d ? r.recv : 0));
}
const veteran = (b)=>b.t - Math.max(0, (b.region.joined || 0) - 3600000) >= RULES.mercado.aliancaHoras * 3600000;
function logTrade(s, dir, p, v, tax) {
    s.region.trade = [
        ...s.region.trade || [],
        {
            t: s.t,
            dir,
            p: p.slice(),
            v: v.slice(),
            tax
        }
    ].slice(-20);
}
function sendResources(w, s, p, a) {
    const m = RULES.mercado, info = marketInfo(s);
    check(info.nivel > 0 && s.levels[0] >= m.casteloRemetente, 'REQUIREMENT');
    check(Array.isArray(a) && a.length === 4 && a.every((v)=>Number.isSafeInteger(v) && v >= 0) && sum(a) > 0, 'INVALID');
    const dest = town(w, p);
    check(dest && dest !== s && allied(s, dest), 'NOT_ALLY');
    check(dest.levels[0] >= m.casteloDestino, 'REQUIREMENT');
    check(veteran(s) && veteran(dest), 'NEW_ALLY');
    check(sum(a) <= info.capacidade && sum(a) <= info.restante, 'MARKET_LIMIT');
    check(a.every((v, k)=>v <= s.r[k]), 'INSUFFICIENT_RESOURCES');
    const q = officers.find((x)=>!s.jobs.some((j)=>j.q === x));
    check(q && s.jobs.filter((j)=>j.p).length < marchLimit(s), 'QUEUE_BUSY');
    const load = a.map((v)=>Math.floor(v * (1 - info.taxa))), tax = sum(a) - sum(load), d = gameDay(s.t), r = s.region.market || {};
    book(s, a.map((v)=>-v), 'Mercado · envio');
    s.region.market = {
        ...r,
        sentDay: d,
        sent: info.enviadoHoje + sum(a)
    };
    const sec = marchSeconds(w, s, p, zero());
    s.jobs.push({
        kind: 'out',
        q,
        p: p.slice(),
        a: zero(),
        action: 'send',
        load,
        tax,
        cost: zero(),
        id: ++s.id,
        start: s.t,
        end: s.t + 1000 * sec,
        formation: 0,
        challenge: 0,
        route: route(p, s.base)
    });
}
function deliverTrade(w, s, j) {
    const dest = town(w, j.p), ms = travelDuration(j);
    if (dest && allied(s, dest)) {
        let room = receiveLimit(dest);
        const got = j.load.map((v)=>{
            const q = Math.min(v, room);
            room -= q;
            return q;
        });
        if (sum(got)) {
            credit(dest, got, 'Mercado · recebido');
            const r = dest.region.market || {}, d = gameDay(dest.t);
            dest.region.market = {
                ...r,
                recvDay: d,
                recv: (r.recvDay === d ? r.recv : 0) + sum(got)
            };
            logTrade(dest, 'in', s.base, got, 0);
            logTrade(s, 'out', dest.base, got, j.tax || 0);
            bump(s, 'comercio', sum(got));
            j.load = j.load.map((v, k)=>v - got[k]);
        }
    }
    j.original = zero();
    j.loot = zero();
    j.wounds = zero();
    j.loss = zero();
    back(s, j, ms);
    report(s, j, sum(j.load) ? 'Mercado · carga devolvida' : 'Mercado · entrega concluída');
}
const rallyCapacity = (s)=>Math.floor(marchSize(s) * (1 + RULES.salao.capacidadePorNivel * (s.levels[SALAO] || 0)));
function rallyMembers(w, host, id) {
    return governors(w).filter((b)=>b !== host).flatMap((b)=>b.jobs.filter((j)=>j.rally === id && j.action === 'rally' && j.kind === 'hold' && same(j.host, host.base)).map((j)=>({
                b,
                j
            })));
}
const rallyOf = (b)=>b.jobs.find((j)=>j.action === 'rally' && j.kind === 'hold' && j.rallyHost);
function rallyJob(s, a, extra) {
    check(Array.isArray(a) && a.length === 4 && a.every((v, k)=>Number.isSafeInteger(v) && v >= 0 && v <= s.army[k]) && sum(a) > 0 && sum(a) <= marchSize(s), 'INVALID');
    const q = officers.find((x)=>!s.jobs.some((j)=>j.q === x));
    check(q && s.jobs.filter((j)=>j.p).length < marchLimit(s), 'QUEUE_BUSY');
    a.forEach((v, k)=>s.army[k] -= v);
    const j = {
        kind: 'hold',
        action: 'rally',
        q,
        a: a.slice(),
        cost: zero(),
        wounds: zero(),
        loss: zero(),
        loot: zero(),
        formation: 0,
        challenge: 0,
        id: ++s.id,
        start: s.t,
        ...extra
    };
    s.jobs.push(j);
    return j;
}
function declareWar(b) {
    b.region.shield = 0;
    b.region.peace = 0;
    b.region.hostil = b.t;
    b.region.raids++;
}
function startRally(w, s, p, a, minutes, formation = 0, post = 0, confirmado = false) {
    check(s.levels[SALAO] > 0 && s.region.clan >= 0, 'REQUIREMENT');
    check(RULES.salao.preparoMin.includes(minutes), 'INVALID');
    check(!rallyOf(s), 'QUEUE_BUSY');
    const chefe = chefeEm(w, p, s.t);
    if (chefe) {
        chefeConvoca(w, s, chefe, a, minutes, formation);
        return;
    }
    const trono = same(p, capital), dest = trono ? null : town(w, p);
    if (trono) {
        check([
            0,
            1,
            2
        ].includes(post), 'INVALID');
        check(canContend(w, s, minutes * 60 + marchSeconds(w, s, p, a), post), 'CUP');
        const j = rallyJob(s, a, {
            p: capital.slice(),
            end: s.t + minutes * 60000,
            duration: 1000 * marchSeconds(w, s, p, a),
            rallyHost: true,
            formation,
            capital: true,
            post,
            route: route(p, s.base)
        });
        j.rally = j.id;
        chamarAliados(w, s, null);
        return;
    }
    check(dest && dest !== s && !allied(s, dest), 'INVALID_TARGET');
    check(!pact(s, dest, s.t), 'TREATY');
    check(safeUntil(dest) <= s.t, 'PROTECTED');
    check(!newcomer(dest, s.t), 'NEWCOMER');
    check(confirmado || !(s === w || s.human) || !protecaoPerdas(s).length, 'SHIELD');
    const j = rallyJob(s, a, {
        p: dest.base.slice(),
        end: s.t + minutes * 60000,
        duration: 1000 * marchSeconds(w, s, p, a),
        rallyHost: true,
        formation,
        route: route(p, s.base)
    });
    j.rally = j.id;
    declareWar(s);
    chamarAliados(w, s, dest);
}
function chamarAliados(w, s, dest) {
    for (const amigo of w.bots){
        if (amigo === s || amigo === dest || amigo.human || !allied(amigo, s) || amigo.jobs.some((m)=>m.p) || sum(amigo.army) < 100) continue;
        const tropa = botMarchArmy(amigo, .4);
        try {
            joinRally(w, amigo, s.base, tropa);
        } catch  {}
    }
}
function joinRally(w, s, hostBase, a) {
    const host = town(w, hostBase);
    check(host && host !== s && allied(s, host), 'NOT_ALLY');
    const r = rallyOf(host);
    check(r, 'NO_RALLY');
    check(!s.jobs.some((j)=>j.rally === r.id && same(j.host || [], host.base)), 'QUEUE_BUSY');
    const total = sum(r.a) + rallyMembers(w, host, r.id).reduce((n, x)=>n + sum(x.j.a), 0);
    if (r.capital) check([
        'ready',
        'reinforce'
    ].includes(cupStatus(w, s, 0, r.post)), 'CUP');
    check(total + sum(a) <= rallyCapacity(host) && rallyMembers(w, host, r.id).length < RULES.salao.participantes - 1, 'RALLY_FULL');
    const ida = 1000 * marchSeconds(w, s, host.base, a);
    check(s.t + ida <= r.end, 'TOO_FAR');
    if (r.alvo) {
        check(s.levels[0] >= cacaEspecie(r.alvo.e).castelo, 'REQUIREMENT');
        check(vigorLivre(s) >= r.vigor, 'VIGOR');
        vigorAcerta(s);
    }
    rallyJob(s, a, {
        p: host.base.slice(),
        host: host.base.slice(),
        rally: r.id,
        end: r.end + 60000,
        duration: Math.max(1000, ida),
        route: route(host.base, s.base),
        ...r.capital ? {
            capital: true
        } : {},
        ...r.alvo ? {
            alvo: {
                ...r.alvo
            },
            vigor: r.vigor
        } : {}
    });
    if (!r.capital && !r.alvo) declareWar(s);
}
function releaseRally(w, host, id) {
    for (const x of rallyMembers(w, host, id))x.j.end = Math.max(x.b.t, host.t);
}
function cancelRally(w, s) {
    const j = rallyOf(s);
    check(j, 'NO_RALLY');
    releaseRally(w, s, j.rally);
    s.jobs.splice(s.jobs.indexOf(j), 1);
    s.jobs.push(j);
    j.rallyHost = false;
    j.end = s.t;
}
function leaveRally(w, s) {
    const j = s.jobs.find((m)=>m.action === 'rally' && m.kind === 'hold' && m.host);
    check(j, 'NO_RALLY');
    j.end = s.t;
}
function launchRally(w, s, j) {
    const sec = Math.max(1, Math.round(j.duration / 1000));
    if (j.capital) {
        launchCapitalRally(w, s, j, sec);
        return;
    }
    j.kind = 'out';
    j.action = 'wrally';
    j.start = s.t;
    j.end = s.t + sec * 1000;
    for (const x of rallyMembers(w, s, j.rally)){
        if (!allied(s, x.b)) {
            x.j.end = Math.max(x.b.t, s.t);
            continue;
        }
        x.j.end = j.end + 60000;
        x.j.duration = 1000 * marchSeconds(w, x.b, j.p, x.j.a);
        x.j.route = route(j.p, x.b.base);
    }
}
function launchCapitalRally(w, s, j, sec) {
    const membros = rallyMembers(w, s, j.rally);
    delete j.capital;
    if (!canContend(w, s, sec, j.post)) {
        releaseRally(w, s, j.rally);
        j.rallyHost = false;
        j.end = s.t + 1000;
        return;
    }
    launchCapital(w, s);
    delete j.rallyHost;
    j.kind = 'out';
    j.action = 'capital';
    j.start = s.t;
    j.end = s.t + sec * 1000;
    for (const x of membros){
        delete x.j.capital;
        if (!allied(s, x.b) || !canContend(w, x.b, sec, j.post)) {
            x.j.end = Math.max(x.b.t, s.t);
            continue;
        }
        launchCapital(w, x.b);
        x.j.capital = true;
        x.j.post = j.post;
        x.j.end = j.end + 60000;
        x.j.duration = 1000 * marchSeconds(w, x.b, capital, x.j.a);
        x.j.route = route(capital, x.b.base);
    }
}
function shareLosses(armies, left) {
    const out = armies.map((a)=>a.slice());
    for(let u = 0; u < 4; u++){
        const total = armies.reduce((n, a)=>n + a[u], 0), lost = total - left[u];
        if (lost <= 0) continue;
        let rest = lost;
        const parts = armies.map((a, i)=>{
            const q = Math.floor(a[u] * lost / total);
            rest -= q;
            return q;
        });
        for(let i = 0; rest > 0; i = (i + 1) % armies.length)if (parts[i] < armies[i][u]) {
            parts[i]++;
            rest--;
        }
        parts.forEach((q, i)=>out[i][u] -= q);
    }
    return out;
}
function rallyKit(all) {
    const lead = combatKit(all[0].b);
    const avg = (f, u)=>{
        const n = all.reduce((t, x)=>t + x.j.a[u], 0);
        return n ? all.reduce((t, x)=>t + f(combatKit(x.b), u) * x.j.a[u], 0) / n : f(lead, u);
    };
    return {
        tier: [
            0,
            1,
            2,
            3
        ].map((u)=>avg((k, i)=>k.tier[i], u)),
        branch: lead.branch,
        mast: [
            0,
            1,
            2,
            3
        ].map((u)=>avg((k, i)=>k.mast?.[i] || 0, u))
    };
}
function resolveRally(w, s, j) {
    const b = town(w, j.p), ms = travelDuration(j), members = rallyMembers(w, s, j.rally), all = [
        {
            b: s,
            j
        },
        ...members
    ];
    const release = ()=>{
        for (const x of members)x.j.end = Math.max(x.b.t, s.t);
    };
    j.original = j.a.slice();
    j.loot = zero();
    j.wounds = zero();
    j.loss = zero();
    if (!b || allied(s, b) || pact(s, b, s.t) || safeUntil(b) > s.t || newcomer(b, s.t)) {
        release();
        back(s, j, ms);
        report(s, j, 'Destino protegido · retirada');
        return;
    }
    const aux = stationed(w, b).filter((x)=>x.j.kind === 'hold');
    const defenders = [
        b.army.slice(),
        ...aux.map((x)=>x.j.a.slice())
    ];
    const guard = [
        0,
        1,
        2,
        3
    ].map((u)=>defenders.reduce((n, a)=>n + a[u], 0));
    const total = [
        0,
        1,
        2,
        3
    ].map((u)=>all.reduce((n, x)=>n + x.j.a[u], 0));
    const wall = wallBonus(b), bonus = attackSkill(s, j), defense = defenseSkill(b, s.t);
    const result = fight(total, guard, bonus, wall, defense, j.formation || 0, b.strategy.formation, rallyKit(all), combatKit(b), b.traps);
    b.traps -= result.trapped;
    const mine = shareLosses(all.map((x)=>x.j.a), result.left), theirs = shareLosses(defenders, result.enemy);
    const enemyLost = sum(guard) - sum(result.enemy), sent = sum(total);
    all.forEach((x, i)=>{
        const share = sum(x.j.a) / Math.max(1, sent);
        x.j.original = x.j.original || x.j.a.slice();
        const d = harm(x.b, x.j.a, mine[i]);
        x.j.wounds = d.w;
        x.j.loss = d.loss;
        x.j.a = mine[i];
        x.j.loot = zero();
        x.j.battle = {
            ...result,
            bonus,
            wall,
            defense,
            rules: 2,
            versao: RULES_VERSION
        };
        bump(x.b, 'abates', enemyLost * share);
        honrar(w, x.b, b, Math.floor(enemyLost * share));
        honrar(w, b, x.b, sum(x.j.loss) + sum(x.j.wounds));
        bump(x.b, 'guerra', sum(x.j.original));
        if (result.win) bump(x.b, 'vitorias', 1);
    });
    const antes = sum(defenders[0]);
    const def = harm(b, defenders[0], theirs[0]);
    b.army = theirs[0];
    def.w.forEach((v, k)=>b.hurt[k] += v);
    aux.forEach((x, i)=>{
        const d = harm(x.b, x.j.a, theirs[i + 1]);
        x.j.a = theirs[i + 1];
        d.w.forEach((v, k)=>x.j.wounds[k] += v);
        d.loss.forEach((v, k)=>x.j.loss[k] += v);
    });
    b.region.breach += Math.min(Math.max(0, hpWall(b)), Math.ceil(sent / 2) + 15 * total[3]);
    marcaCerco(b, result.win);
    let fracaoSaque = 0;
    if (result.win) {
        s.region.wins++;
        const rooms = all.map((x)=>Math.floor(cargo(x.b, x.j) * lootFactor(s, b))), roomTotal = sum(rooms);
        if (roomTotal > 0) {
            let room = roomTotal;
            const keep = reserve(b), taken = b.r.map((n)=>{
                const v = Math.min(Math.max(0, n - keep), room);
                room -= v;
                return v;
            });
            fracaoSaque = sum(taken) / Math.max(1, sum(b.r));
            book(b, taken.map((v)=>-v), 'Saque por ataque conjunto');
            const given = zero();
            all.forEach((x, i)=>{
                x.j.loot = taken.map((v)=>Math.floor(v * rooms[i] / roomTotal));
                x.j.loot.forEach((v, k)=>given[k] += v);
            });
            taken.forEach((v, k)=>j.loot[k] += v - given[k]);
        }
    }
    const perdidos = antes - sum(b.army);
    b.region.peace = Math.max(b.region.peace, s.t + raidTruce(s, b, result.win, perdidos >= PVP.perdaPesadaMinimo ? perdidos / Math.max(1, antes) : 0, fracaoSaque));
    for (const x of members){
        report(x.b, x.j, result.win ? 'Ataque conjunto vitorioso' : 'Ataque conjunto repelido');
        x.j.end = Math.max(x.b.t, s.t);
    }
    b.mail.unshift({
        title: result.win ? 'Cidade vencida' : 'Ataque repelido',
        id: j.id,
        t: b.t,
        p: s.base.slice(),
        who: lordOf(s),
        a: total,
        q: j.q,
        action: 'wrally',
        defending: true,
        start: j.start,
        end: b.t,
        kind: 'back',
        battle: j.battle,
        loss: def.loss,
        wounds: def.w
    });
    back(s, j, ms);
    report(s, j, result.win ? 'Ataque conjunto vitorioso' : 'Ataque conjunto repelido');
}
const CONTRACTS = [
    {
        k: 'treino',
        texto: (n)=>'Treinar ' + n + ' soldados',
        meta: (c)=>20 * c
    },
    {
        k: 'obras',
        texto: (n)=>'Concluir ' + n + (n > 1 ? ' obras' : ' obra'),
        meta: (c)=>c < 12 ? 2 : 1
    },
    {
        k: 'pesquisa',
        texto: (n)=>'Concluir ' + n + ' pesquisa',
        meta: ()=>1
    },
    {
        k: 'coleta',
        texto: (n)=>'Trazer ' + n.toLocaleString('pt-BR') + ' recursos coletando',
        meta: (c)=>200 * c * c
    },
    {
        k: 'vitorias',
        texto: (n)=>'Vencer ' + n + ' batalha',
        meta: ()=>1
    },
    {
        k: 'cura',
        texto: (n)=>'Curar ' + n + ' feridos',
        meta: (c)=>10 * c
    },
    {
        k: 'abates',
        texto: (n)=>'Derrotar ' + n + ' soldados inimigos',
        meta: (c)=>15 * c
    }
];
function contracts(s) {
    const l = s.levels[TAVERNA] || 0;
    if (!l) return [];
    const today = gameDay(s.t), d = s.daily && s.daily.day === today ? s.daily : {
        day: today,
        castle: s.levels[0],
        base: s.stats || {},
        claimed: []
    }, count = Math.min(CONTRACTS.length, 3 + Math.floor(l / 10));
    const order = CONTRACTS.map((_, i)=>i).sort((a, b)=>mix(d.day, s.base[0], s.base[1], a) - mix(d.day, s.base[0], s.base[1], b));
    return order.slice(0, count).map((t, i)=>{
        const c = CONTRACTS[t], goal = c.meta(Math.max(1, d.castle));
        const progress = Math.min(goal, (s.stats?.[c.k] || 0) - (d.base[c.k] || 0));
        const roll = mix(d.day, s.base[0], s.base[1], t, 7) % 100, rank = roll < l ? 3 : roll < l * 3 ? 2 : 1;
        const reward = {
            ['mat' + rank]: rank === 1 ? 2 + Math.floor(l / 6) : 1,
            [[
                'speed300',
                'speed3600',
                'xp100'
            ][l < 10 ? 0 : roll % 3]]: 1
        };
        return {
            i,
            id: t,
            texto: c.texto(goal),
            goal,
            progress,
            reward,
            claimed: d.claimed.includes(t)
        };
    });
}
function claimContract(s, i) {
    rollDaily(s);
    const c = contracts(s)[i];
    check(c && !c.claimed && c.progress >= c.goal, 'REQUIREMENT');
    for (const [id, n] of Object.entries(c.reward))check(itemCount(s, id) + n <= itemLimit, 'ITEM_LIMIT');
    for (const [id, n] of Object.entries(c.reward))modifyItem(s, id, n);
    s.daily.claimed.push(c.id);
}
function wellInfo(s) {
    const m = RULES.poco, l = s.levels[POCO] || 0, d = gameDay(s.t), w = s.well && s.well.day === d ? s.well : {
        day: d,
        free: 0,
        paid: 0,
        total: s.well?.total || 0
    };
    const gratis = l ? Math.min(m.desejosMax, m.desejosBase + Math.floor(l / m.niveisPorDesejo)) : 0;
    const custo = l ? payable(s, m.custo.map((v)=>Math.round(v * m.crescimento ** w.paid * (1 + l / 10)))) : zero();
    const desvio = Math.floor(l / 5), chances = [
        m.chances[0] - 5 * desvio,
        m.chances[1] + 2 * desvio,
        m.chances[2] + 2 * desvio,
        m.chances[3] + desvio,
        m.chances[4]
    ];
    return {
        nivel: l,
        uso: w,
        gratis,
        restamGratis: Math.max(0, gratis - w.free),
        restamPagos: l ? m.pagosPorDia - w.paid : 0,
        custo,
        chances
    };
}
const wishYield = (s, k)=>Math.max(500, Math.floor(rate(s, k) / 2));
function wish(s, k) {
    const info = wellInfo(s);
    check(info.nivel > 0 && info.restamGratis > 0, 'REQUIREMENT');
    check(Number.isSafeInteger(k) && k >= 0 && k < 4, 'INVALID');
    const n = info.uso.total, dobro = mix(s.base[0], s.base[1], info.uso.day, n, 3) % 10 === 0;
    const got = zero();
    got[k] = wishYield(s, k) * (dobro ? 2 : 1);
    s.well = {
        ...info.uso,
        free: info.uso.free + 1,
        total: n + 1
    };
    credit(s, got, 'Poço dos Desejos');
}
function wishPaid(s) {
    const info = wellInfo(s);
    check(info.nivel > 0 && info.restamPagos > 0, 'REQUIREMENT');
    check(info.custo.every((v, k)=>v <= s.r[k]), 'INSUFFICIENT_RESOURCES');
    const n = info.uso.total;
    let roll = mix(s.base[0], s.base[1], info.uso.day, n, 11) % 100, rank = 1;
    for (const c of info.chances){
        if (roll < c) break;
        roll -= c;
        rank++;
    }
    const id = 'mat' + Math.min(5, rank), extra = mix(s.base[0], s.base[1], info.uso.day, n, 13) % 100 < 8 ? 'speed3600' : '';
    check(itemCount(s, id) < itemLimit && (!extra || itemCount(s, extra) < itemLimit), 'ITEM_LIMIT');
    book(s, info.custo.map((v)=>-v), 'Poço dos Desejos · oferenda');
    s.well = {
        ...info.uso,
        paid: info.uso.paid + 1,
        total: n + 1
    };
    modifyItem(s, id, 1);
    if (extra) modifyItem(s, extra, 1);
}
function structureOrder(w, s, type, { i, n, a, p, para, formation = 0, post = 0, confirm = false }) {
    if (type === 'send') sendResources(w, s, p, a);
    else if (type === 'troca') trocar(s, i, para, n);
    else if (type === 'rallyStart') startRally(w, s, p, a, n, formation, post, confirm === true);
    else if (type === 'rallyJoin') joinRally(w, s, p, a);
    else if (type === 'rallyCancel') cancelRally(w, s);
    else if (type === 'rallyLeave') leaveRally(w, s);
    else if (type === 'contract') claimContract(s, i);
    else if (type === 'wish') wish(s, i);
    else if (type === 'wishPaid') wishPaid(s);
}
const GEAR_SLOTS = [
    'Arma',
    'Elmo',
    'Armadura',
    'Calças',
    'Botas',
    'Acessório'
];
const GEAR_LINES = [
    {
        id: 'militar',
        nome: 'Militar',
        efeito: 'ataque',
        set: 'Conquista'
    },
    {
        id: 'defensiva',
        nome: 'Defensiva',
        efeito: 'defesa',
        set: 'Baluarte'
    },
    {
        id: 'economia',
        nome: 'Economia',
        efeito: 'produção',
        set: 'Prosperidade'
    },
    {
        id: 'coleta',
        nome: 'Coleta',
        efeito: 'carga e coleta',
        set: 'Caravaneiro'
    }
];
const GEAR_RARITY = [
    'Comum',
    'Incomum',
    'Rara',
    'Épica',
    'Lendária'
];
const gearState = (s)=>s.gear || (s.gear = {
        next: 0,
        items: [],
        worn: [
            0,
            0,
            0,
            0,
            0,
            0
        ]
    });
const gearItem = (s, id)=>s.gear?.items.find((x)=>x.id === id);
const gearName = (x)=>GEAR_SLOTS[x.slot] + ' ' + GEAR_LINES[x.line].set + ' ' + GEAR_RARITY[x.rarity].toLowerCase() + (x.plus ? ' +' + x.plus : '');
function gearValue(x) {
    const e = RULES.equipamento;
    return e.base[x.rarity] * (1 + e.porTier * x.tier) * (1 + e.porAprimoramento * x.plus);
}
const wornItems = (s)=>s.gear ? s.gear.worn.map((id)=>id ? gearItem(s, id) : null).filter(Boolean) : [];
function gearBonus(s, line) {
    const g = s.gear;
    if (!g) return 0;
    const e = RULES.equipamento;
    let n = 0, total = 0;
    for (const id of g.worn){
        if (!id) continue;
        for (const x of g.items)if (x.id === id) {
            if (x.line === line) {
                n++;
                total += gearValue(x);
            }
            break;
        }
    }
    if (!n) return 0;
    return Math.min(e.teto[line], total + (n >= 6 ? e.conjunto[1] : n >= 3 ? e.conjunto[0] : 0));
}
const lordTier = (s)=>RULES.equipamento.nivelSenhor.reduce((t, n, i)=>lordLevel(s) >= n ? i : t, 0);
function forgeCost(s, rarity, tier) {
    const e = RULES.equipamento;
    return {
        cost: payable(s, e.custo.map((v)=>v * e.porRaridade ** rarity * (1 + tier))),
        sec: e.tempoBase * 4 ** rarity * (1 + tier),
        mats: {
            id: 'mat' + (rarity + 1),
            n: e.materiais
        }
    };
}
function enhanceCost(s, x) {
    const e = RULES.equipamento, n = x.plus + 1, f = n * n * (1 + x.rarity) * (1 + x.tier);
    return {
        cost: payable(s, e.custoAprimorar.map((v)=>v * f)),
        mats: {
            id: 'mat' + (x.rarity + 1),
            n: Math.ceil(n / 3)
        },
        forja: n * 2
    };
}
function addGear(s, slot, line, rarity, tier, plus = 0) {
    const g = gearState(s);
    check(g.items.length < RULES.equipamento.maximo, 'ARMORY_FULL');
    const x = {
        id: ++g.next,
        slot,
        line,
        rarity,
        tier,
        plus
    };
    g.items.push(x);
    return x;
}
const gearLocked = (s)=>s.jobs.some((j)=>j.p);
function equipmentOrder(s, type, d, w) {
    const e = RULES.equipamento, forge = s.levels[FERRARIA] || 0;
    if (type === 'equip') {
        const x = gearItem(s, d.n);
        check(x, 'INVALID');
        check(!gearLocked(s), 'GEAR_LOCKED');
        check(lordLevel(s) >= e.nivelSenhor[x.tier], 'LORD_LEVEL');
        s.gear.worn[x.slot] = x.id;
    } else if (type === 'unequip') {
        check(Number.isInteger(d.i) && d.i >= 0 && d.i < 6 && s.gear?.worn[d.i], 'INVALID');
        check(!gearLocked(s), 'GEAR_LOCKED');
        s.gear.worn[d.i] = 0;
    } else if (type === 'forge') {
        const { i: slot, line, rarity, tier } = d;
        check([
            slot,
            line,
            rarity,
            tier
        ].every(Number.isInteger) && slot >= 0 && slot < 6 && line >= 0 && line < 4 && rarity >= 0 && rarity < 5 && tier >= 0 && tier < 5, 'INVALID');
        check(forge > 0 && forge >= e.forjaPorRaridade[rarity] && forge >= e.forjaPorTier[tier], 'REQUIREMENT');
        check(lordLevel(s) >= e.nivelSenhor[tier], 'LORD_LEVEL');
        check(!s.jobs.some((j)=>j.q === 'forge'), 'QUEUE_BUSY');
        check(gearState(s).items.length < e.maximo, 'ARMORY_FULL');
        const c = forgeCost(s, rarity, tier);
        check(itemCount(s, c.mats.id) >= c.mats.n, 'NO_MATERIAL');
        check(c.cost.every((v, k)=>v <= s.r[k]), 'INSUFFICIENT_RESOURCES');
        modifyItem(s, c.mats.id, -c.mats.n);
        book(s, c.cost.map((v)=>-v), 'Forja');
        s.jobs.push({
            kind: 'forge',
            q: 'forge',
            i: slot,
            line,
            rarity,
            tier,
            mats: c.mats,
            cost: c.cost,
            id: ++s.id,
            start: s.t,
            end: s.t + 1000 * c.sec
        });
    } else if (type === 'enhance') {
        const x = gearItem(s, d.n);
        check(x && x.plus < e.aprimoramentoMax, 'REQUIREMENT');
        check(!gearLocked(s), 'GEAR_LOCKED');
        const c = enhanceCost(s, x);
        check(forge >= c.forja, 'REQUIREMENT');
        check(itemCount(s, c.mats.id) >= c.mats.n, 'NO_MATERIAL');
        check(c.cost.every((v, k)=>v <= s.r[k]), 'INSUFFICIENT_RESOURCES');
        modifyItem(s, c.mats.id, -c.mats.n);
        book(s, c.cost.map((v)=>-v), 'Aprimoramento');
        x.plus++;
    } else if (type === 'salvage') {
        const x = gearItem(s, d.n);
        check(x && !s.gear.worn.includes(x.id), 'REQUIREMENT');
        modifyItem(s, 'mat' + (x.rarity + 1), e.desmanche);
        s.gear.items.splice(s.gear.items.indexOf(x), 1);
    } else if (type === 'combine') {
        const n = /^mat([1-4])$/.exec(d.item || '')?.[1];
        check(n, 'INVALID');
        check(forge > 0 && forge >= e.forjaPorRaridade[+n], 'REQUIREMENT');
        check(itemCount(s, d.item) >= e.fundir, 'NO_MATERIAL');
        modifyItem(s, d.item, -e.fundir);
        modifyItem(s, 'mat' + (+n + 1), 1);
    }
}
const validForge = (j)=>[
        [
            j.i,
            6
        ],
        [
            j.line,
            4
        ],
        [
            j.rarity,
            5
        ],
        [
            j.tier,
            5
        ]
    ].every(([v, n])=>Number.isInteger(v) && v >= 0 && v < n) && /^mat[1-5]$/.test(j.mats?.id) && Number.isInteger(j.mats.n) && j.mats.n > 0;
function finishForge(s, j) {
    if (gearState(s).items.length < RULES.equipamento.maximo) {
        addGear(s, j.i, j.line, j.rarity, j.tier);
        return;
    }
    credit(s, j.cost, 'Forja · arsenal cheio');
    const livre = itemLimit - itemCount(s, j.mats.id);
    if (livre > 0) modifyItem(s, j.mats.id, Math.min(livre, j.mats.n));
}
function validGear(s) {
    if (s.gear === undefined) return true;
    const g = s.gear, n = (v)=>Number.isSafeInteger(v) && v >= 0, e = RULES.equipamento;
    return n(g.next) && Array.isArray(g.items) && g.items.length <= e.maximo && new Set(g.items.map((x)=>x.id)).size === g.items.length && g.items.every((x)=>n(x.id) && x.id <= g.next && n(x.slot) && x.slot < 6 && n(x.line) && x.line < 4 && n(x.rarity) && x.rarity < 5 && n(x.tier) && x.tier < 5 && n(x.plus) && x.plus <= e.aprimoramentoMax) && Array.isArray(g.worn) && g.worn.length === 6 && g.worn.every((id, slot)=>id === 0 || g.items.some((x)=>x.id === id && x.slot === slot));
}
const LEGACY_GEAR = [
    {
        slot: 0,
        line: 0
    },
    {
        slot: 5,
        line: 3
    },
    {
        slot: 2,
        line: 1
    }
];
function migrateGear(b) {
    const old = b.region?.gear;
    if (!Array.isArray(old) || !old.slice(0, 3).some(Boolean)) return;
    LEGACY_GEAR.forEach((d, i)=>{
        if (old[i]) {
            const x = addGear(b, d.slot, d.line, 2, 0, 4);
            if (!b.gear.worn[d.slot]) b.gear.worn[d.slot] = x.id;
            old[i] = 0;
        }
    });
}
const RANKINGS = [
    {
        id: 'poder',
        nome: 'Poder total',
        desc: 'Construções, pesquisas e todas as tropas, inclusive feridos.'
    },
    {
        id: 'forca',
        nome: 'Força militar',
        desc: 'Só tropas aptas, com o equipamento e as pesquisas atuais. Feridos não contam.'
    },
    {
        id: 'desenvolvimento',
        nome: 'Desenvolvimento',
        desc: 'Somente construções e pesquisas.'
    },
    {
        id: 'abates',
        nome: 'Abates',
        desc: 'Soldados de outras cidades derrotados. Contam até 2 batalhas por adversário a cada dia.'
    },
    {
        id: 'coleta',
        nome: 'Coleta',
        desc: 'Recursos trazidos do mapa.'
    },
    {
        id: 'eventos',
        nome: 'Eventos',
        desc: '5 pontos por coroa e 1 por participação nas temporadas recentes da capital.'
    },
    {
        id: 'conquistas',
        nome: 'Conquistas',
        desc: 'Fortes tomados. O mesmo forte conta uma vez por dia.'
    },
    {
        id: 'vitorias',
        nome: 'Vitórias',
        desc: 'Batalhas vencidas contra o reino.'
    },
    {
        id: 'fortes',
        nome: 'Territórios',
        desc: 'Terras dominadas neste momento.'
    },
    {
        id: 'nivel',
        nome: 'Nível',
        desc: 'Nível do governante.'
    }
];
const batalhasPorAdversario = 2;
function fama(b) {
    const dia = gameDay(b.t);
    if (!b.fame || b.fame.day !== dia) b.fame = {
        day: dia,
        vs: {},
        forts: [],
        ruins: [],
        drops: 0
    };
    return b.fame;
}
function validFame(f) {
    return !!f && Number.isSafeInteger(f.day) && f.day >= 0 && !!f.vs && typeof f.vs === 'object' && !Array.isArray(f.vs) && Object.values(f.vs).every((n)=>Number.isSafeInteger(n) && n >= 0) && Array.isArray(f.forts) && f.forts.every((p)=>typeof p === 'string') && (f.ruins === undefined || Array.isArray(f.ruins) && f.ruins.every((p)=>typeof p === 'string')) && (f.drops === undefined || Number.isSafeInteger(f.drops) && f.drops >= 0);
}
function honrar(w, quem, contra, abates) {
    if (!(abates > 0)) return;
    const k = governors(w).indexOf(contra), f = fama(quem);
    if (k < 0 || (f.vs[k] || 0) >= batalhasPorAdversario) return;
    f.vs[k] = (f.vs[k] || 0) + 1;
    bump(quem, 'honra', abates);
}
function registrarConquista(s, p) {
    const f = fama(s), chave = String(p);
    if (f.forts.includes(chave)) return;
    f.forts.push(chave);
    bump(s, 'conquistas', 1);
}
function forcaMilitar(b) {
    const kit = combatKit(b), aptas = [
        b.army,
        ...b.jobs.filter((j)=>j.p && j.a).map((j)=>j.a)
    ];
    return Math.round(aptas.reduce((n, a)=>n + a.reduce((m, q, u)=>m + q * (stats[u][0] * kitPower(kit, u, 0) + stats[u][1] * kitPower(kit, u, 1)), 0), 0));
}
function rankValue(w, b, id) {
    if (id === 'poder') return power(b);
    if (id === 'forca') return forcaMilitar(b);
    if (id === 'desenvolvimento') return sum(b.levels) * 100 + sum(b.tech) * 70;
    if (id === 'abates') return b.stats?.honra || 0;
    if (id === 'coleta') return b.stats?.coleta || 0;
    if (id === 'conquistas') return b.stats?.conquistas || 0;
    if (id === 'eventos') {
        const i = governors(w).indexOf(b);
        return w.imperialHistory.reduce((n, h)=>n + (h.winner === i ? 5 : 0) + (h.entries.includes(i) ? 1 : 0), 0);
    }
    if (id === 'vitorias') return b.region.wins;
    if (id === 'fortes') return b.estates.lands.length;
    if (id === 'nivel') return lordLevel(b);
    return 0;
}
const rankTable = (w, id)=>governors(w).map((b, i)=>({
            i,
            b,
            value: rankValue(w, b, id)
        })).sort((a, b)=>b.value - a.value || a.i - b.i);
const mapDistance = (p)=>Math.hypot(p[0] - capital[0], p[1] - capital[1]);
function regiaoFaixa(p) {
    const r = RULES.mapa.regioes, sede = PROVINCIA_SEDES[provinciaDe(p)];
    const mede = (d, k, largura)=>{
        const i = Math.max(0, r.findIndex((x)=>d <= x[k])), ini = i ? r[i - 1][k] : 0, fim = Math.min(r[i][k], ini + largura);
        return [
            i,
            Math.min(1, (d - ini) / Math.max(1, fim - ini))
        ];
    };
    const a = mede(mapDistance(p), 'raio', 140), b = mede(Math.hypot(p[0] - sede[0], p[1] - sede[1]), 'sede', 80);
    return b[0] < a[0] || b[0] === a[0] && b[1] < a[1] ? b : a;
}
const regionInfo = (p)=>RULES.mapa.regioes[regiaoFaixa(p)[0]];
function ruinAt(p, t) {
    return tile(p).k === 4 && !same(p, first) && terrainHash(p[0] + gameDay(t) * 7, p[1] * 3 + gameDay(t)) % RULES.mapa.ruinaUmaEm === 0;
}
function siteReward(p, ruina) {
    const faixa = regionInfo(p).material;
    return ruina ? {
        id: 'mat' + Math.min(5, faixa + 1),
        n: 2
    } : {
        id: 'mat' + faixa,
        n: 1
    };
}
function claimSite(s, p) {
    const f = fama(s), chave = String(p);
    f.ruins ??= [];
    f.drops ??= 0;
    const ruina = s.levels[0] >= RULES.mapa.ruinaCastelo && ruinAt(p, s.t) && !f.ruins.includes(chave) && f.ruins.length < RULES.mapa.ruinasPorDia;
    if (!ruina && f.drops >= RULES.mapa.quedasPorDia) return null;
    const premio = siteReward(p, ruina);
    if (itemCount(s, premio.id) + premio.n > itemLimit) return null;
    modifyItem(s, premio.id, premio.n);
    if (ruina) f.ruins.push(chave);
    else f.drops++;
    return premio;
}
function territoryBonus(w, s, p) {
    const perto = (g)=>g.estates.lands.some((l)=>Math.hypot(l.p[0] - p[0], l.p[1] - p[1]) <= RULES.mapa.raioTerritorio);
    return governors(w).some((g)=>(g === s || allied(s, g)) && perto(g)) ? 1 + RULES.mapa.bonusColeta : 1;
}
const COLETA = RULES.coleta;
function coletaRitmo(w, s, p, a) {
    const frente = a.reduce((n, v, u)=>n + v * COLETA.porTropa[u], 0), teto = COLETA.tetoBase + COLETA.tetoPorNivel * tile(p).l;
    const bonus = (1 + COLETA.logistica * logisticsExtra(s.tech[0])) * (1 + COLETA.castelo * Math.max(0, s.levels[0] - 10)) * (1 + gearBonus(s, 3)) * territoryBonus(w, s, p);
    return {
        porSegundo: Math.min(frente, teto) * bonus,
        lotado: frente >= teto,
        bonus
    };
}
function coletaSegundos(w, s, p, a, quantidade) {
    const r = coletaRitmo(w, s, p, a).porSegundo;
    if (quantidade <= 0 || r <= 0) return 0;
    const inicio = COLETA.inicio.find((f)=>s.levels[0] <= f.ate), t = Math.max(COLETA.minimoSeg, Math.ceil(quantidade / r));
    return inicio ? Math.min(inicio.maximo, t) : t;
}
function coletaPrevia(w, s, p, a, q) {
    const capacidade = cargo(s, {
        a,
        q
    }), estoque = nodeStock(w, p, s.t), quantidade = Math.min(capacidade, estoque), segundos = coletaSegundos(w, s, p, a, quantidade), ritmo = coletaRitmo(w, s, p, a);
    return {
        recurso: tile(p).k,
        capacidade,
        estoque,
        quantidade,
        segundos,
        lotado: ritmo.lotado,
        bonus: ritmo.bonus,
        porHora: segundos ? Math.round(quantidade / segundos * 3600) : 0,
        limite: capacidade <= estoque ? 'carga' : 'ponto'
    };
}
function pontoOcupado(w, p) {
    for (const b of governors(w))for (const j of b.jobs)if (j.kind === 'hold' && j.action === 'gather' && same(j.p, p)) return {
        b,
        j
    };
    return null;
}
function gatheredSoFar(j, t) {
    const f = Math.max(0, Math.min(1, (t - j.start) / Math.max(1, j.end - j.start))), base = j.colhido || 0;
    return j.loot.map((n)=>n ? Math.floor(Math.min(n, base) + Math.max(0, n - base) * f) : 0);
}
function coletaEstado(s, j) {
    const colhido = sum(gatheredSoFar(j, s.t)), meta = sum(j.loot), k = j.loot.findIndex((n)=>n > 0), falta = Math.max(0, j.end - s.t);
    return {
        recurso: k < 0 ? tile(j.p).k : k,
        colhido,
        meta,
        capacidade: cargo(s, j),
        saque: j.saque || 0,
        tropas: sum(j.a),
        porHora: falta ? Math.round((meta - colhido) / falta * 3600000) : 0,
        fim: j.end,
        falta,
        limite: j.limite || 'carga'
    };
}
function iniciarColeta(w, s, j, ms, saque = 0) {
    const k = tile(j.p).k, estoque = nodeStock(w, j.p, s.t), livre = Math.max(0, cargo(s, j) - saque), n = Math.min(livre, estoque);
    if (n < 1) return false;
    drawNode(w, j.p, n, s.t);
    j.loot = zero();
    j.loot[k] = n;
    j.colhido = 0;
    j.limite = livre <= estoque ? 'carga' : 'ponto';
    if (saque) j.saque = saque;
    j.kind = 'hold';
    j.duration = ms;
    j.start = s.t;
    j.end = s.t + coletaSegundos(w, s, j.p, j.a, n) * 1000;
    delete j.motionAt;
    delete j.motionFraction;
    delete j.travelDuration;
    w.used[String(j.p)] = j.end;
    s.jobs.push(j);
    return true;
}
function fecharColeta(w, s, j, colhido) {
    const k = tile(j.p).k, retirado = j.loot[k] || 0, leva = Math.min(colhido, Math.max(0, cargo(s, j) - (j.saque || 0)));
    if (retirado > leva) drawNode(w, j.p, leva - retirado, s.t);
    j.loot = zero();
    j.loot[k] = leva + (j.saque || 0);
    delete j.saque;
    delete j.colhido;
    delete w.used[String(j.p)];
    return leva;
}
function disputaBloqueio(w, s, b) {
    if (b === s || allied(s, b)) return 'ALLIED';
    if (pact(s, b, w.t)) return 'TREATY';
    if (COLETA.disputa.protegeIniciante && newcomer(b, s.t)) return 'NEWCOMER';
    if (COLETA.disputa.protegeEscudo && safeUntil(b) > s.t) return 'PROTECTED';
    return '';
}
function pontoIntel(s, b, h) {
    const nivel = spyLevel(s, b), total = sum(h.a), passo = Math.max(10, Math.ceil(total * .25 / 10) * 10), r = {
        nivel,
        castle: b.levels[0],
        formation: h.formation || 0,
        loot: zero(),
        ponto: true
    };
    r.faixa = nivel >= 2 ? [
        total,
        total
    ] : [
        Math.max(1, Math.floor(total / passo) * passo),
        Math.floor(total / passo) * passo + passo
    ];
    if (nivel >= 2) r.loot = gatheredSoFar(h, s.t);
    if (nivel >= 3) r.tiers = combatKit(b);
    return r;
}
function disputaPonto(w, s, j) {
    const ms = travelDuration(j), x = pontoOcupado(w, j.p);
    j.original = j.a.slice();
    j.loot = zero();
    j.wounds = zero();
    j.loss = zero();
    j.ponto = true;
    if (!x) {
        back(s, j, ms);
        report(s, j, 'Ponto vazio · retorno');
        return;
    }
    const { b, j: h } = x;
    if (j.action === 'scout') {
        j.intel = pontoIntel(s, b, h);
        j.who = lordOf(b);
        j.guard = j.intel.nivel >= 2 ? h.a.slice() : zero();
        if ((b === w || b.human) && b !== s && b.levels[13] >= 2) b.mail.unshift({
            title: 'Espião avistado',
            id: j.id,
            t: b.t,
            p: j.p.slice(),
            who: lordOf(s),
            a: [
                1,
                0,
                0,
                0
            ],
            q: j.q,
            action: 'scout',
            defending: true,
            sighted: true,
            ponto: true,
            start: j.start,
            end: b.t,
            kind: 'back'
        });
        back(s, j, ms);
        report(s, j, 'Espionagem do ponto concluída');
        return;
    }
    if (disputaBloqueio(w, s, b)) {
        back(s, j, ms);
        report(s, j, 'Ponto protegido · retirada');
        return;
    }
    const guarda = h.a.slice(), k = tile(j.p).k, colhido = sum(gatheredSoFar(h, s.t)), bonus = attackSkill(s, j), defense = defenseSkill(b, s.t), atacante = j.a.slice();
    const extra = beaconIntel(b, s, {
        ...j,
        end: s.t
    }), r = fight(j.a, guarda, bonus, 0, defense, j.formation || 0, h.formation || 0, combatKit(s), combatKit(b));
    const batalha = {
        ...r,
        bonus,
        wall: 0,
        defense,
        rules: 2,
        versao: RULES_VERSION
    }, caidos = sum(guarda) - sum(r.enemy), abatidos = sum(atacante) - sum(r.left);
    j.guard = guarda;
    j.battle = batalha;
    bump(s, 'abates', caidos);
    bump(s, 'guerra', sum(atacante));
    if (r.win) bump(s, 'vitorias', 1);
    bump(b, 'abates', abatidos);
    honrar(w, s, b, caidos);
    honrar(w, b, s, abatidos);
    const da = harm(s, atacante, r.left);
    j.a = r.left.slice();
    j.loss = da.loss;
    j.wounds = da.w;
    const dd = harm(b, guarda, r.enemy);
    h.a = r.enemy.slice();
    h.loss = (h.loss || zero()).map((v, i)=>v + dd.loss[i]);
    h.wounds = (h.wounds || zero()).map((v, i)=>v + dd.w[i]);
    const relato = (titulo, mais)=>report(b, {
            ...h,
            ...mais,
            p: j.p.slice(),
            who: lordOf(s),
            from: extra.origin,
            intelTorre: {
                level: extra.level,
                formation: extra.formation,
                commander: extra.commander,
                castle: extra.castle,
                bonus: extra.bonus
            },
            original: guarda,
            a: r.enemy.slice(),
            guard: atacante,
            wounds: dd.w,
            loss: dd.loss,
            battle: batalha,
            defending: true,
            ponto: true,
            action: 'attack'
        }, titulo);
    if (s === w && !b.human) {
        shiftStanding(b, w.t, -15);
        addClash(b, w.t, r.win ? 'Você tomou um ponto de coleta deste reino' : 'Seu ataque a um ponto foi repelido');
    }
    if (b === w && !s.human) addClash(s, w.t, r.win ? 'Este reino tomou um ponto de coleta seu' : 'Você defendeu um ponto contra este reino');
    if (!b.human) b.grudge = {
        p: s.base.slice(),
        until: s.t + GRUDGE_MS
    };
    if (!s.human && s !== w) spurn(s, b.base, s.t);
    if (!r.win && sum(h.a)) {
        const cabe = Math.min(h.saque || 0, cargo(b, h));
        if ((h.saque || 0) > cabe) {
            drawNode(w, h.p, cabe - h.saque, s.t);
            h.saque = cabe;
        }
        const antes = h.loot[k], leva = Math.min(colhido, Math.max(0, cargo(b, h) - (h.saque || 0))), alvo = Math.max(leva, Math.min(antes, Math.max(0, cargo(b, h) - (h.saque || 0))));
        if (antes > alvo) drawNode(w, h.p, alvo - antes, s.t);
        if (alvo < antes) h.limite = 'carga';
        h.loot = zero();
        h.loot[k] = alvo;
        h.colhido = leva;
        h.start = b.t;
        h.end = b.t + (alvo > leva ? coletaSegundos(w, b, h.p, h.a, alvo - leva) * 1000 : 1000);
        w.used[String(h.p)] = h.end;
        relato('Ponto defendido', {
            loot: zero(),
            carga: {
                colhido,
                preservado: leva,
                meta: alvo,
                continua: true
            }
        });
        back(s, j, ms);
        report(s, j, 'Ataque ao ponto repelido');
    } else {
        const tomado = r.win ? Math.min(Math.floor(colhido * COLETA.disputa.saque), cargo(s, j)) : 0;
        b.jobs.splice(b.jobs.indexOf(h), 1);
        const antes = h.loot[k], salvo = Math.min(colhido - tomado, Math.max(0, cargo(b, h) - (h.saque || 0))), devolvido = antes - tomado - salvo;
        if (devolvido > 0) drawNode(w, h.p, -devolvido, s.t);
        const guardado = salvo + Math.min(h.saque || 0, cargo(b, h));
        h.loot = zero();
        h.loot[k] = guardado;
        delete h.saque;
        delete h.colhido;
        delete w.used[String(h.p)];
        back(b, h, h.duration);
        relato(r.win ? 'Ponto perdido' : 'Ponto sem sobreviventes', {
            loot: h.loot.slice(),
            carga: {
                colhido,
                preservado: guardado,
                tomado,
                continua: false
            }
        });
        if (r.win) {
            s.region.wins++;
            const fica = COLETA.disputa.vencedorColhe && sum(j.a) > 0 && iniciarColeta(w, s, Object.assign(j, {
                action: 'gather'
            }), ms, tomado);
            if (!fica) {
                j.action = 'attack';
                j.loot = zero();
                j.loot[k] = tomado;
                back(s, j, ms);
            }
            const l = zero();
            l[k] = tomado;
            report(s, {
                ...j,
                action: 'attack',
                loot: l,
                saque: undefined,
                ocupou: fica
            }, 'Ponto conquistado');
            if (fica) {
                j.venceu = true;
                delete j.battle;
                delete j.guard;
                j.original = j.a.slice();
                j.loss = zero();
                s.region.xp[officers.indexOf(j.q)] = Math.min(Number.MAX_SAFE_INTEGER, s.region.xp[officers.indexOf(j.q)] + 5);
                if (itemCount(s, 'xp20') < itemLimit) modifyItem(s, 'xp20', 1);
            }
        } else {
            back(s, j, ms);
            report(s, j, 'Ponto sem sobreviventes');
        }
    }
    b.v++;
}
function ataquesAosPontos(w, s = w) {
    const meus = s.jobs.filter((j)=>j.kind === 'hold' && j.action === 'gather');
    return !meus.length ? [] : governors(w).filter((b)=>b !== s).flatMap((b)=>b.jobs.filter((j)=>j.kind === 'out' && j.action === 'attack' && j.end > s.t && meus.some((m)=>same(m.p, j.p) && m.end > j.end)).map((j)=>({
                b,
                j,
                ponto: true,
                key: b.base.join(',') + ':' + (j.id ?? j.start)
            }))).sort((x, y)=>x.j.end - y.j.end);
}
function botPonto(w, b, i) {
    const fase = Math.floor((w.t - w.start) / RULES.mundo.turnoMs), ia = COLETA.ia;
    if (i % 4 < 2 || fase < 4 || !slotDue(fase, 8, (4 + i) % 8) || b.levels[0] < PVP.casteloMinimo || !b.levels[3] || recovering(b) || b.jobs.some((j)=>j.p)) return false;
    const alvos = [];
    for (const d of governors(w))if (d !== b) {
        for (const j of d.jobs)if (j.kind === 'hold' && j.action === 'gather' && distance(j.p, b.base) <= ia.alcance && !disputaBloqueio(w, b, d) && raidableBy(w, b, d) && !spurned(b, d, w.t)) alvos.push({
            d,
            j,
            l: distance(j.p, b.base)
        });
    }
    alvos.sort((x, y)=>x.l - y.l);
    for (const { d, j } of alvos){
        const a = botMarchArmy(b, ia.parcela), n = Math.min(d.levels[0] * ia.guardaPorCastelo, marchSize(d)), suposta = [
            Math.ceil(n * .6),
            Math.ceil(n * .25),
            Math.ceil(n * .15),
            0
        ];
        if (!sum(a) || w.t + marchSeconds(w, b, j.p, a) * 1000 >= j.end) continue;
        const r = fight(a, suposta, attackSkill(b), 0, 0, activeFormation(a, 1), 0, combatKit(b), BASE_TIERS);
        if (!r.win || 1 - sum(r.left) / sum(a) > ia.perdaMaxima) continue;
        act(b, 'march', {
            p: j.p.slice(),
            a,
            action: 'attack',
            formation: activeFormation(a, 1),
            confirm: true
        }, w);
        return true;
    }
    return false;
}
const VIGOR = RULES.vigor;
const vigorRegistro = (s)=>s.vigor || {
        n: VIGOR.maximo,
        t: s.t
    };
const vigorReserva = (s)=>s.jobs.reduce((n, j)=>n + (j.kind !== 'back' && j.vigor || 0), 0);
function vigorTotal(s, t = s.t) {
    const v = vigorRegistro(s);
    return v.n >= VIGOR.maximo ? v.n : Math.min(VIGOR.maximo, v.n + Math.floor(Math.max(0, t - v.t) / VIGOR.regeneraMs));
}
const vigorLivre = (s)=>Math.max(0, vigorTotal(s) - vigorReserva(s));
function vigorAcerta(s) {
    const v = vigorRegistro(s), n = vigorTotal(s);
    s.vigor = {
        ...v,
        n,
        t: n >= VIGOR.maximo ? s.t : v.t + (n - v.n) * VIGOR.regeneraMs
    };
    return s.vigor;
}
const vigorDia = (s)=>s.vigor?.dia?.d === periodDay(s.t) ? s.vigor.dia.n : 0;
const vigorCabe = (s)=>Math.max(0, Math.min(VIGOR.teto - vigorTotal(s), VIGOR.pocaoPorDia - vigorDia(s)));
function vigorSoma(s, pontos, pocao = false) {
    check(Number.isSafeInteger(pontos) && pontos > 0, 'INVALID');
    if (pocao) check(pontos <= vigorCabe(s), 'VIGOR_LIMIT');
    const v = vigorAcerta(s);
    v.n = Math.min(VIGOR.teto, v.n + pontos);
    if (pocao) v.dia = {
        d: periodDay(s.t),
        n: vigorDia(s) + pontos
    };
}
function vigorCobra(s, j) {
    const custo = j.vigor || 0;
    if (!custo) return 0;
    const v = vigorAcerta(s);
    v.n = Math.max(0, v.n - custo);
    delete j.vigor;
    j.gasto = custo;
    return custo;
}
function vigorInfo(s) {
    const total = vigorTotal(s), v = vigorRegistro(s), cheio = total >= VIGOR.maximo, reserva = vigorReserva(s);
    const proximo = cheio ? 0 : v.t + (total - v.n + 1) * VIGOR.regeneraMs - s.t;
    return {
        total,
        livre: Math.max(0, total - reserva),
        reserva,
        maximo: VIGOR.maximo,
        teto: VIGOR.teto,
        cheio,
        proximoMs: proximo,
        cheioMs: cheio ? 0 : proximo + (VIGOR.maximo - total - 1) * VIGOR.regeneraMs,
        cabe: vigorCabe(s),
        bebido: vigorDia(s),
        porDia: VIGOR.pocaoPorDia
    };
}
function validVigor(s) {
    const v = s.vigor, nat = (n)=>Number.isSafeInteger(n) && n >= 0;
    if (v === undefined) return s.jobs.every((j)=>!j.vigor) || vigorReserva(s) <= VIGOR.maximo;
    return !!v && typeof v === 'object' && nat(v.n) && v.n <= VIGOR.teto && nat(v.t) && v.t <= s.t && (v.dia === undefined || nat(v.dia.d) && nat(v.dia.n) && v.dia.n <= VIGOR.pocaoPorDia) && vigorReserva(s) <= vigorTotal(s);
}
const RELEVO = "4160m80e119<72V<0cfm71Le00030QOe3s00WK0ht?8e038etfT@0<PSt3d0e86esG2qSdA>8m?413m0qO0400QH0NN@89O80snQtQPhOB0eqqm7m00>0O09228P?0q34200@80P000<6028040830me020200?P3>00630R778P03@0f00P0802H28009<PT74T39C<@PL404e04N00402@0@H000680Ve1m0PSI00Pem9100020J0@000P40m48200@00R00000028H40220P10B0002<P4<P0838T108P90P0P00P1H00@4000>LP41L010?8e0e1e8@060P0020000@4@06<00P3e00RQ00P110000220@0P000001H00S10P0gf0000020804B2080@40eT0C000000eHP4100@B0S4P1PP10<Pe40006H031H00e1003Q1e9708000010003eL@86000PGeP00003m6200003P0gP0000080H002P001RQ00H0000@0070100m@0HeQ00810LqeP1:PhC00068P1HS0080P0800700P@H2201002002>000000R00<03e@Lm10H0gQ1@0L0e0P4200006P1te@0080<000<20820S01P00S00e114P000AR0@0e06000VT00?001s200<9008602@081H01?000PqS30g01000040P0<10008000eP><8480NP30040R004040020PQ7Hm01<0<00gL00@60V00420R10m100Q0202T00480<080600000RfT780q10H4>0VP186030600800711R1t00014000<2000P10000<<8480BP0040060020>00400Q40800000R0PO0@e?0<02080T0040083A0404@0000H0@6480m00hm4FN0H00A0I6e04@@06@2P1P012P320@0m8B6H00@2@@P17e008800030P0PP800784000P1<30380882000h4TC00@V0800808H0H2000?3T00418044H2P3<N0s1038>4qSA0P10P7P80eP1>m34401320C20008H<10000P@@P00P0m0I0000000PSH000e6000PQd3e<008000P0QPh200@0000020H0@2004201m9100000<L4024O0<2000N4P3ei01021300X10?060020V003e4044L000000@@@000P0e0@@200P00PS00@0e07P0PQ9T@@02H40@m1P0P40040e16e30<0N00104000130@00P0<4000:004000N003eW1R1>014t10e7000@7B<PW3P4<8080NP0?8@e00e000000P7?050202003Pn0BR80108@00>e0PImC000H0800064P4000@0@000000021004<30>0080008R10<00V810434010>100380004L80t3Pn0H200eW0<0P000e30Q000110P;03000800s4P3001000P0Le0mn83000A0L0T0q4P800000@04010000P00>040O00q@2PPQ32<00P0000400100R1020R080800410S0@408Ph0P000000004P0@600@00R80m@0e800304000007<018@66800@PqS10H0n102040P0N03P110000L0L0V00NP<40P708000@00000030063840002P9600P04PP0000R00100000000000@P0040080mS@P0003000?8383004000>0P00PH00000?0400<2P0Ne3V?00080e440662O0H<106P10160AHe1P0@PQ<7000000SA6P00001080000126P0?6H44000000I0200H003ef0020001PT3e3008000H0000e80000080703N0m0Pe0g?2@0@0Qq7028P30P?10<0000B>@0g00002fm3B80g001P7P71m030140P0PI4P1q3g01T00000>;0@Pm0220g1e90007007P308H000@00e1e8P001000>01I0>00P0P3@m000Pm<0000301<00000002<B000H0043Q30@0N0000>031e0000m3P0Pf006m0PS0>000P0>800000820sS0@00eA007P700m010000P1P0010@000m81@P9000P100H@P40nm14002e000020P006<000@m0@H26P0e16@0@4P02100P00P12@Pf0480003030P0P02008008000?R0P04f1003@0P@e1340@0P10016TP006@e0@000000200@HP02gP18800Q0000076003I000qq1iH0200034@0@<00P100P7m0000P@0P08002820e10@000@20H210621W0>e1001H04@0<>40H00@000800@00@P0@0@04004010H011g100@00P16804H20108000m81ae00@00V0gP@831P01206m00P1P0e13P02P00Pm10000@e000?3004<s18P0201M00P08L60@420000@0100004000P@P1P<076@4S0<10000000TP10@0>P00860m1GJ311020P0?QO0T1H02r00q18P3Q1@>7P120000P100@2@800022g0m0P0@P0@00>016088<00<P000000P1DH044200002T3P<@20m1801010000q11810401004@q34020002010<0C00m?00m30m006273@83PI000100000m3P<V022640m110P000004000e008000P000004e1IL24028@<44s1P0P40m1A01P19400>1AP90000000gh7P@00046818002000600QS1mH00020R00Pr8600000P01W10N007e0<m31@20@8P00H@0g@@0000e1Pe9070hA@<00W1e8mHqQP0P02<1RQ103@40I82201P9@00P1P3>HP0<e0Lm7<0000000002W1mI0e0004C@I90020600f00V104H4IP1He1RN>00@021@0A0n00P02m320@430qCP80@01e1@m834000@<0PT301P00A@L0810CP022144L0P9q100q1<PQ10000020n08AaS1020R@000000<00g1023P4@8hT3@0Q0<000000RP000@00P12e2<0e10HmPP00000P10P9>0018P00P02@00101081m30280R<000000781P0@P30e3<84004Te8<P<330386P0R0@4m000P140g011H29000g0000190001020B0Re12P0TPq1P0m0e0H40P000006080<004010000<00202qC04004002000038000002306>90e008e0?P100s0<0P1600080000340R10P41K00@P000?@6q3030<0200B000801H0@00Ae1L<0P08B004000280?030000H0000Ne004P1800W110004001000000q11P009@0IP00020<0400B0000001200611010B8000000L00N40NRP4001HP01001@004200QH@0m9<H4003002@0>0C2088He008MP0e0P40016A6000400?04e@10T1gT00?0P0P1000ee7000L00100VP000<<P00<B0H801f4H00L80g3P40210P3P00000043000HP0@N8e440<0P400N00200L0P02qIP10Qh00112000B00H0O04003401P702N0P0P<0@0<0710@@i0010U0m00LHP0PH000@0000P02880P1e0@100P04104000>B0@Hm00@H@e8800000>PqC0000m00060m070431030040000PQmO0400><0211P36001P00P<>0020B00003080H00L0Q10Q000000200608>2P1P12QQ00001000020<00qe3020@Hm90P000@0mC@088H<8000e06083406000PPP000nt4800<<0a10004P1011407<00<0300P<0000H0080s<0710P10430340062006200Qe1101007A200000e0400VL<0068<0008S40H80P8@0<P000f18024e0P11300PtL@008HH<00300@6P3670004hH0600P9000P10000R803B00000200010460H>q0:R1C20080>PW10P0080440Xn800<080100R3P0040000LR000P000380509<0P@0gq@008HH0H4003H<3340400PSA40007002003;0200102000000400P310n108e1801200@8HH233@0H080?<4X1000000P10B03012800@P@00000@0@R00H80H0PP1PeO0440B0I0000qT06<P7e013@81007080P06103P0004000R10m00PL80037@02000R0eq@L@014e4P0L064q1H03000AP1Ph0R0A880PP0000m00@00203H>0H00R1P060702R3N0000m00LPQ<h1>5e80<0401000<10200006@e3T0m831e0402q?@0q000@0eP1mP0A80t09R140q1H070000P70P0R1@840e10130T400080P?LN0N20P37040100V4s01m0f9100RHR100eH0<080@000000V001@>m@20P0002q08P00QH08000@0013m41PI000A0000H0q3>00400T000P40H68H2027010004@00?eC4720P30T<1000eHeQ30121<10000000qm0<@030Q144e00IP1e48841P100RH0e5000m000@0e00<300@P106a100PP80q30078T181000<10810P0<0010P0m030603<7701QP0?30P0PnPP70020P00000800qP0Pe1800042100@2da00801e1002I0PQ702g1@0e031L8300P93478100PQ10q00P002P00886q?0070Pf0032P70H004006Wb7020Q012q<0PrQP3840R10020000081000002000330@22q800HP0Bg006P00018P300008>0P060001847eP<001008@000B0P0B800mC00>08g1030@2080040483P2000e0040300Q30100P01002070208>000010410110P80<A06PQ0@800>01020LP00000H80100P420e0800f040P0nPT00N000L8@0m00A20001200000002800P0P0000P80002e0000000f00007<600082<20060822100P041B00020P000C03120H00404@0@000PIB0001030Q0206120S102200H8P00PTC000200e00002000080@P4001P8P002W7800200@00P080401000H44@<1006100P020V80004P102R030V980H60q00e@PPSAP0H020P000301000P70040000480P1002070P3004060P@000m0H0P12861H0S71I0480@<003@0P120041800000000P107204A0P0803@4R0C0m9806<080001eI3000>@000180131P0000@04e00B000010PP040P1004TQ00P003q0@8000982>@P906e4>20qH06@TQ100S71000000000000?P0000PIm03P<P@g0e?400<000000q30@0080e01000P70m1e@0004P30m0@68e90P08@00008PQ90P000g00008930670PA@4e8@00LH4>VLR100R9020IPP0P0000<001000eh<8SPq0100@@000@0026e2e3<80P00@220000<PPPPP0604P30P0e3L0Q7@H8H0@4@@PS8000002180700B007P0gQ40I000000T4HP120TAe30e7I>0e1P0L01020022806@m01000P1BPP14340603L8RS30@4004308f10P1<s?9Q300103600?4e?s4q800eP@N004306@8900N40?H0q031BPHe10040e017042P00e?N00e10H80L006044H0H0m90m0PP7RP10T774401sH0100e40@0301261P<840Pt380P02400L6e?>@8A08P0eI0P4P00P<@01q40t18P0170eHe380<8P11?04400@0NT0eee1I0@8T980004P0Tmn0m00C2PQ100W34401mr0000P?2m1C02481q804023S10PL2<020<03>00P08P00e010e700He00m30P3008180P8P1<1<0PSm?@4000>0T00m00h90m809@0824000Wf8@@0200Q1P8432031fI6@00@8>8SL04<023008003g02e870000000H00P0<H00e200P?00m000P10060000@008008000m090000483009Qe00s00<103C0I600000100@0000R001062001B@421180H<R0PH00s00P0803R00P812804249P08080600P4000400e0080000<04300H0H00Hm10m0?020@LP300m3100e@0>20030f90000J100mP080P0>00L000000<2R0800801PI00V0001@0SS0000120800mA00e08064000000001P30I00e0qe<411P0PQHHH06QfI02C8@04e0@R7000@0L4P020RA<003a0400e080P1>P0H0m100060400000000O024H231R0n7100022480P=B00e182<2060N2P002042LH0e0qP8H20280S@H>0221f0R00P8@H0006000LqH821480Rm126<7q00H084e060080419006Q000@g3000B4R4@213P0@6P000<3<@003T40@08040gO0e1e0004e3PmPfeH0AH0P71<0Ae?e3<3g0VP000e000040qPmL88000C@0P1N<36P14m0H>me1010<02fC063100qP2H0400003406P700e1m4020e302420P00030sn80eP8P10030m31eI0h01073N0Oe74W@2sA003L0e0@07<3m0fO<0@0PSe040m81001213L0000m1g?06Qt14700P=04P180008980mPL0081QO00002@0000P10020g1A4PP0010060m70Pe4R10804N0m000004>A003>0@00PLP7m00s42P001SQ4@e9008001P<000PA0nL2>0W1<700030001880P000@00m108011e0000P080000006000gM00P0801600126P0270@0P40@000004220640mLP00P0LRP0T06Pe00P16e030e100200140012004001nt180037103N00@000@040P0020181080RH@08100@600@<Y10mH807440004006?0P3000380e10T1HBA00HPP0010H2P000L000000<e00802086001q0003008010?n184077<0<60000<600<00804e186T94RW@00P10=700t98@0008000<@04000NN00>000600003e11P080@011e1100Q82eH400H00HP10H04002820e1004@4003P<e0@80?8X08000<@8m04s<0HeTH2>000<0401@@P1<01?080Pe30@0000P1e00e4L01L000000020P32000H0002<1004B061e000NN@H01P0P00000420334HLR109P0@00P0O0000078<H0@00m802e00<I01000880@@03802P0e10P30C4@V011Q10f0<0A<300001060P0200004022<001HL0?14000LeC@8000P000000302348C01@1R0C0009m1<Q01O@240@0000024<0m0P100P808@0000@4000BHT7Rn40q703V1et9>0@600@001060002?102800600A00e0sQ0083HP?e<000V1P10913e5088200P1P9P0@0@eSH0302S32PWe<00044<8e00107eH40H4600g0012a3H>0104@>0>2@Rp@22e300e00P0806@01Tf@000<00@00004C800?e0<2>0020307060W000@02@0T00@0700P0P00000002073HN<e0080g90B0Ve100e=40@2007003@<028<00@00H00010020000020006001@e00088V3e046002<000P0H2<2020704040P00Q103PPP040020000000004@@404106@@08H06@8006@008P88HR10010030400@<00P00000000000@00@40004P020P@0@0HTWm3<0000<@000000420004@800000000000000e1304000000000Be4101220048?02P0004@0<@@00HP1018<R3P08T340P122400080002000H40008h1204L000@0T8880800<P11005041eS000@0010102@000081P410801<000800P8?203300P086000044000s@@0@H007@4002P380S00L807<0072q12?000840240S1604q0000008@80020HP<1001P400700e@80Pm006@Pm00T140P0800900P80001H42660801H60P04>6P000eP0A@003e70D00420118H006q90L0m12>0808<00<020400m1200080000060eH80P000<01<m900@021000008H0638100H00000P020R3e00000A00H00000>00m000R1@@00320104001000@00?2mA08P0B02006HL00@00P00007P0PH0000080RP@002008mP0e0?60g871000000874?m<048100000020B6R8e10WhL2P00001220030043H0<060He80800080030O0e3H8P0000010nA0B010010036P04e4H000<060P01628Te0001044R<71000A000P1Oem044<@H00040700SIP3e0qHL63<4032020s11000000g3ePI8800@80100e0g1e800000120qQ4L00@20V018Pn4@000068084P1690@4Q@0108?5V8030B0B06104W0Q@06H0@400H0?002007T0088608>8<0e00q10000020R300s@000q02A02P0n10@0m00P3T0800L0000P97000@6<80824@0@4s141400WP010H<00K0?@00204208120800800808@00P0200040008<P0q080e@<8100008T0001040000<110000VA100181213L4901@400g0082@0@<8@08<00B04C0<3000Q0P100P1@006e00000>0e144<00900P30P00000<0P8H@0ALT0e00<0H40@84P1Hm100604000>801024400B000<002B08@00PL00L00@8P80<00@0010e002eT000000P3000<P122e1@40840PQ40L02J0@06Pn300oT000e0H00H40P80=0L40H06eOHP000600Q006H0Q0LP100N020L80<P1H0002Q00H80R0P@2600e0Q00Q102e0022000@1040mQ10001@80000P11PhA0iSB000I@0@e810BP00008800H002L00e008QQ0P0000P10P7n07HP0030>0040300P700@010003<0230eO600022003420000120PP000P08mQ0T00H0010PP81402e<pC0040000e8PAP4H00108008416seQP008000@000000P10002I00020004<02@0043000000Is<0P7<1>?P@00<003030004100P00000e0803e10@0120PPe0800e100400P000m0eS02m3030@002404WfAP0QI0820PH48A0m10000B8fLB800<L62C0880100008>e0003e3<840004000Ql00063400111<@0040C030@P1RP0Q0P90PqC@00P0YHP1P0n00081070@20160430H002Ae@>00m9A@He1PI<0RtheS<02<X?0B0eH0300P0H6P0002P30040000010RY10P904n9042V1000RW06>L00100010708m0@00043e0@008000800H02080000200000PS@0004e008@0P8002fl00@0468<0P0P00004010000@06P10@0P80802@0C>PP100e000261020Q106L@001180006008044008200H008000H@8e1Q0N@003a500040BH0000e004000H0m30V10Q3060H0P1P1B0008P0T?0P08010C0P90@@2P0@000100e000263P100142424P010m@J80000P426060P14POP040P1ee92e0063@400048H0P<00T12000<01f7043PQ10?4@V1300>1000008040m0004700@2e40P3e1011R4m00844W0101@@P0060000tAT@00000@<40P00000Cm7>0P0VP80P00V3274@04030@004400000@02B60800000260@2300>0P00<T0000T0<00602P4P0007P1P1008m10H<P100002000000000sh4P000000P00032H002e0>4Q0TQ00PH01>076P04020@000400420016L4400000q61000700B>Q038<100000020<4600000860PC@00@P3@@<P00000P00010@P00qm0302@02001423>80000000f0q100R0P58@24000140T0C0000<700@>q<810008741000600R3P00000820210I0@400001e06003@P0@2I@08P0>000e0400000008e03P3eT320e00248m000PP11@L000T0H400R01400m000?0107LN03g?qhH>01fH682>01>e3600000020226s0A<0<02V1BB0000R@P1@0fC0@0P8P10g1P02100000@070284661H8060N<0004Q10PK000m1A000110<02H000>0V<4Cm0W@6q00q10PA002021?Q?<08004PQ3027sf040<04e1>@8000PO4>0PhSne300P08T3020<000020000000067L8020m<000>e00Th80012g00e300H02@H0000V002e0k04T04400P000T060<2<@80008013064P0040888P1>P022@PT0@0Pl70S10HP080<00480010010000000<02060000002B080mC80020R80010000e1000000000000P4608000mPP0000@0000A0208600010040800@8P0>0122000P004W70600eQ000m1P89003@eW00P3100H0002P000012R180eO<6624PH4<0Q02@PP0002e11VP000P?<08000qmP8:8019000eH20041PP101808eAP10H001P3400e?40W1A8eL0R1040009400>@m2H0Qt11@He00200B00004N>ePt44060P@4H0017000?P0V014h0e0m0i@04020qPP86H00B000PA030e11l062@0Le1001@0S1HR40006H0t10PPL040830@070070@<08017120@P062fH604004H<20P700@8006H6006000>420000R0H0P8P0003082108FP0008e000040030?0420P00300;00W3L00PP00m1@080Q7P40m300H21100P0400162<0040042P00t<86P83<07n10000400020000A000000PALe0I01000P0220800VQ18m0<008000080414P10N00C60490@080@0T10P90P4081e300H002000B30@242L00200<6001@>B40Q7L0?S120000100<000P10000e403400t00<P0002220004030008000000@@0<14P10>003048000P88HT430e1H0800I03001e00000P34@0<7t8P3PPT7813002<073m9O216<m0000006000Q1081e820000s@@<0Q0P600P9000<0000000100006m18142300VP010000n0@q8A0PC00P@@0>P<00q008@004>80m?V0e1P@04004002800389N002q<00@0208002P1HPQP100800Pe@82?1BL@0P000080000V3000000<m1m108300g1120026g0080P00W000nL0<@H02412G<0204<08O2100000820020000021I000PP?0P002000020@0PQ10000000H@0080PL00H08028000<m70@@0300R08100R0P300400T@601000002010788<0P@6400600010>e?q3700000I40000000P0S90>0T0008202030600000300@H02@0H040@P0O40<00H7O00PH@>00002000000<040010080nT1601@60e00H0e48nC00Q?<000000110RO@P9000002046Q0000e020160a000>0<406<7000002000000H004>7Pm04<08000?N604n140000400080<@P806I0000f80000g<0PP100g0e10241e?80000eQ30P700@00000004020820J08036888006P0008P4000080<P0000P006BmPm00q1H00040e084P00018080@H07e280008000R40000@H0P1P0<PPP100810180040<310m3P4e0<P200880000P060@0004C<P00RQ000080@00<P8404000106001e00q007000000002110080400eT4808@30402A20@4280000103?PP0080000080000>100H00?s3B03@00@e000P140@@P020<P100PW40?H0e<000H004<0400700008Pn006110100002P360H02070S00P8B00484B00@040e000P0R1P0001000008e004@1B0000NN0300P1@PeA084?000me064P3eP00s720H@e?000e010tS00208@04@4eA06g100P0022P140s10860000mOR0B0@<040@081H00@P3P10@04000210@0196P1K0002BL06L@00PTfS1L84800eQ8q801001043408PP@@00P028>48030L0000800H6qA0@Pe04T0000020H000008hP140e4T00q0030PSH0T030m0@000>0000009P0B000P0q3kHe0@02Q11P10010P30808000e10280040P10R0H40600>40V1009P0P06@g30ee70q0P000@A0020800P0308e060Pe30s00P108100me138@m0200000m0008000N?0HP0PA0Q1h0301R003@8P000H0P02m70<100000000300m0030@0008P120@60P040qQ0@000000PIH8AT1P00004001P0T0000002000@000f0030P000eQ0PH000@00H0019P31g0<00g100P04@00@0PQ3L0P468000000830PePP30200000030040040PTSQH0600820fm10q30A04000070003P480@6800@00002P31P@0@PS0Tt02@e00@400>0;0P0010210000L0@e@4@0SH0P0<000@000m60ef0Se0100P10P3060@0<0@010H04@<A200P30m403020@006000103<27?<0820310@PS08@00VB@m08Qhq10@800@01e0102048130@@0P01>00PP@21L000Q001e<00H80@020<1000014200@0H010m00TL20000I0e806000000000P102Oc48H2@2P730RP080000608n080sh10PH8L0PCe00040He308eP0010R140002St0>0P002P@>0@4000m100001034e00P00R00<100H40004Q0P10>04000P@402204?e008L004466W00@0400240V000TS3007<400Q@0@0810P300mPW0002720>8<281><010B2Q1004<S0e30080B0P30e0080400<031e000L64106@Ve4880@m8e340q9P10<P0T88L<m01@080R010402040100484000I000H0000004ehA0P760008@20P9H0000@P1<42>70e3010000000@0080L8000?30080P78004m780@02@09g04PTA020201H@0H8P02m00040010020000004000>0N000H0700P420P300A0000NR000@@002P0g0BH2<000P00000000000000T000422400000000PO680@0300B<00Q33004320000mH0A08P0eL0PO000P0@20L00P0T02H00c010@0<1<00P000@0@<6080eP<060P9P0HP00000100000002000gf41PT404?300<P008PC0848P4002000S0404<7P0000ef3108003N00O02001@00<0P10011H1047000480H000BP087008100P0<0H8T10P0P088001e14@000>000P3<10930080480P808PSe840m800R0004000>0000400P@R06H0P1<8020260000S00e1<00216Q07020<0000P00fQ<800e3000@@P08m1000024P0m10608L080400P0000I0200008000080Pn140q108PP1R0002400H000000008A0P18s00@468002700e3N00424118222HP060<G06T3002R7300H000L00020C4401q18<P0L0@0<01e0081003000QA0@00@0@0100220400t10003440200<00000P10H00q032404002>0e@60004<030@L0P9m0000004030HB4>081P400>4003024000P3<P10B8P3H0P10>000P10006P7PPLe0800002<00000100>6?>0000H03e@0020O00e033006400L@e0L0@00<0?ge0f82e1040004040qS4<0e30e00<800424800e1tL0300L07HL010>002q12m800101Hq<1@20?0H0m300002L0Bq0002H0>eH00<R700P00000<<0Pm@P1<10e0901sn0200e9eh0000000RW080eL8P10L00000m00<003806e40107L0A0003Wm38e@08100@002081L0P08>40044000Pe1T7e40me01qn7H0f000P1<8PnQ0T3<>0P3000qf1H000Ae001200880iQ802H00Q0m0@000H0PH0000@TP10B00P01e004mn@00A0@e020014000m02094<40T01000m14L@N0Pe1048<e09f1<@20@Ps10m1H880L@00010e000e000203000001000m0>10PPee1760000P00PP0104100P0H00004P10m002P?60V40400000?6800402090e040H00102P000e90C080P02PL00e0H000800803X1000P000T0V180@20000m820P400e32408T7P08PQ0Q00601m0H08100044P100P3204108000007?00@0040300840802200080009000904A00LP000e00000@040P100000f2010040P4300009004140q308080200X31@P0060m0104000<6080400000e4000@00014200P300030000?04;Le0000100P00N0<000q060PP10020P10Q1n<1000B006M04P0X0068020081<0L04@00600@070@8He?0e120>000m100900@0H0P90P@0P061000Ae000020600g0004m1m00040010q3@000m<0meP1006303011P<1006L@2<NP810@00P<00L8I08080400PP00m16PP00Hs0PI00@60@eP1eA000@H0000SP<00400PfS00C040000CPe10000q10gL<04PL0P014A808ff30n7483P9@0m0006e00@<P001m040NP4>16038084630900020P130Hm10P00P10R000H@000ee0000g0O01880L031@g1L@400TT070000ehnnm0080C0P11<0000R1>HH:00100m09P162Q40e0P@008108q0?>000rH088>000@004P@030eeQ000B2100100N@08800010000LT0008H002LPQ0Q000099283040PffQ100020070H00H020<HH000000m0?0040f<00020P0<00H00L20H200010L00008A401P11P007<030230068T008840e40540@000148@000Pf0Q14001@2860020h33000200060004m00@0fL@00200e020@<00<H00P108>08800@0PO600000H@000eC4030000007NP30P1HR180002860e00402000e160e102@00C040>104@4000<g1200<20B06@008sP00P1Hm090>00101Q030<032e10<L0e40L00eI020000HH008e?42?20208P?2P0010q3100000000H04Hi00L<Pf90@002L002008>2P0e9000H01R08000s00P20Hq71P00044C010000110300060@09>L000Pe80210W0120480004702I60>80PL0400204203P0800100600P00080@eP8224<08T0000400eI002@002100PSLf1041Lm?002004020002000A000100T@0@30@0011002000116@080100000@40L400e040800040100H00106<0004R0080009060608<3000>H00N00200041040Q8000<<NeL01400006H00010P1000PI0mP0000P30140H602005410H>e00000@84q7>00008800840000e100N680008g1PHP01H00816000PH1L0@04e04<00P1044e10B0mHTP80P4610P?00102m120002O0PQ10004?0@00Vt00000062H0e@L0RA0P<R9OP0<10H00<8220000004610400q90@443P30P1?00@0m1@0@40PA4<2P1300<g0020@P0410e<0100900102q94s000Q00P700@010P0P7m00008203600Q00P10000epP0e3@e10406<04000P00000000@0008610P00s0@0001000H04e7H0020@0H>003P000820880003020006804C0010140000P801P00100240800B000V00P1P0140e7QQ3@0300044000H0P10@2P100@000@61@e08s0804000P8@00e?mP0<0g7860H0P100m403000082200760@8000B09010240901P98000V80000V100V13P001100e<m1Q000801P00000H032P3e0m0P0010301P1L48<0>70PP82020HmP0<0P<008@021PPqL0220000QS189000IPP0e000000000004?40004@800T0e0000eP000200L8P3e0<0em3m00200P0800000000P10400100e00<0H20e10<0R100e1000m108P0<hQP0702000100220e100N000P1040<00A0020102P1<f@0L>0e3a1008100q002040e000P90P0000H000P10401P01108000000000000<?20>04000P4100800@0P4P3e0402m00160<X003000804292L2<00f1000080Q1@VP0@<00402000400P@<2000m00000000004q0030304P3001008@H0000@00@00>1001080200004P?00000002e109Q410124@XP02280808>01<7N01h?4P02000204Q0PL000040000S00IL2210Pn0A00000T4L00040Q<0S72010@BPQ1010@00e70n140088<7200H4P3PQ<0000T0P1mf06002?eP100g10@00@2048W16TS?100010L00P02VQH0PH0H<0Vf>fT30240h0emP<20P0e10801P801<2810PSS31?3Pe40Pf0eSq02<8<200<0460PD00002P0e3Ph12806<P0200P6e000P32004@<022010260T000n142A20f88H0<fqP0@40m100P0080409020@030900H680<TQO20420P80T1400m830@<000060<00H0000100P727010@<0P1000T0070000C008P1000008>>0490170<0200S@8m80@401040@00<0180000W0000000000040PmQeL0000001001800P110P@0P0011q101040011001430P0P800A0<1?0040000208PQQ004027N6400006000608ReHeI0@000080@0@P00H100000000006P10eP0PIP004P009010000080110P19ee00RP<02132021011<0@080840000g06100P0004e020@000e001<0000<000<P@RP@eh0PP0@0e0e8@2000@028008e0400h100e021P700e10<0h@0m08H0130P12ge<0P0@401002Lk<1eH0@080@0<000<040040PPP0P0000H00P000m00P8000CP0P0010fA0P100f1P0@0000000<0P3A0700R1@0P166@40004780P10e0100040032P014P1Q8100404e81PP900<000<0048000070PTP009@000220100P100@010f11P006>P00810400R0@0100080B0P30e460R100001>004000>APH2000300003004013R04Q1200T04000302T0N84P<e00C28P900P0000e@080C01>281e400012Q3<8006L000921004P10P1000002043Ph0V0QS0400PT480800>fe000006800X30000<0P8H310P261<100680q08@0P9e106Qq<A02010@0@mL04I0688e3e;34m3W3<80004P000028Pm001>0Q100020H<4m0P4Q030038P0001OH0V1m107304m48fQ0821800Ie31407200040<00Q10e001P11<3H600002@B00e008@0600@0P300@6e00@080801400200180200?0@0400sT000P8e030028S8006N0021020>0P0e00QPQ166H0>10Q3000R002q1@001@@0402P0003H0R00@P1N00e04H@000000P02804P00P0@00030gQ1001@0J040000000T1000@0P1300404L002H00000020P10P1030S1J000P300@000R50080R7e<@004040400160t00e07000@000@V0P84PP00A0P1P000e10200B0P403@qe0P000000<0040000010@0008T082002001Hg0P041<P<<P0100P0600P10000V0004<e980264T100P14PP0<P0?0140000PO0e90m00X04010e00e0030000P847PLP0@R3CP1080081040000eh00040@0001000@0120<0@000P00P00000P0000004O600@P10023<P10001<L01LP0?038P400P?00@0P10m8T000P00@0>4H008P0410A00@02N003900020200000H00100P01002@0000100PQ000080201000030P0008O400000P0438e0@0807000H08<060PH40e?06@2030q1B820004H000mP0H2000800100@80m3@000R0R40034@00f0000@008e004R11P1S00000060A0@002AV060eq4020100080000000060P8H0e04400f40e4000004Q012021@04s000m0@B0000020010000m3@0B0P0202A20@0<1020m00000P04V10P3We02H00400000l?089>Pee4460340010@20000080@88400m400Q10R0100P00110002e@e4VA03s0040e4P010020000A0802@0020?@0P1Pq10020>@ZQ3e8023>0TSm33V80000004T;002P1P184<0>00P0100000000@0H800P08000Q968010mP0300006000<0Q00g1480P80810L28R0000006010002e0@00@20020L0032080061000fe378H00108<TD000P1P100@e@01000PT040H02:0e00201A040Q42m0010103P0P00000H011PQ3488400P00H000e@080>L0Qt000e7B0R000P0ReP1R00000<1080PP10080P000mT0400e3024000121000e88O0@P020000<02@0>e10200042>11e01Q1q00mm=ReQ188m80000PQ0020QP00Hm04R000RGP00100P0@20S00HP14m30@800@00800880e001@0@00000207P000100HB0RR0080800>2H03P3870PeH0V3000001g108fI20A00089088040I0W1V000ee0@40100SP0800088@401309W08P00B@090008200B00008:000@000309100<420@0@TP0080>00?P00200000m00040P000282008Pf00@0061>48H0087HsIH800e3@P0P100Pe002000<e001N<0s0@0002PW7800N><0008P0m8@00e08060P000@86000P0010He3007V1H0L000e80000001003000000P00P0000L2@4400644I00H0T?@P00@00P81228P3862P0>H@m0eP1020<7800TC0000000m0L0001@B<0206<PI4004R0100H0304001NeH@0Pe1@001000004600808T1HPA0000P00400000L00@000@08@e0609P76000160e0>0@e0P?0V70004H00P10@004mH@@0000028040><P104<VS1000H0245801e0He00f30eP08@00408004@@s10Sf0010408<2000000e040001<@P?>0H0?620P164m76020eP1P1N2006LP0P30PP00H@P300000P@40060@080T4210H00008090P07m000S10@0e0e0008001000<300e14?040m@<000100P0H@4@2400A00@0403P0026m?4000P1101<0P07<80e<00e1080026@000024210P@40068000000008000e08e7Pe10004P3000000020S0800000<18?0fPe00410000844g0400P000000224001eC00P003R00800S4?801008P30<000600@P700070PH0004n80048100840VQ80@60V10004P108000>04PP0@00P0@m@820e00e1414000>00R000600e1080600000P000e108P10HR928?40800I4084P00600<P700P700m0184200044@2@80003<0040410464P10<0008>430P30000@8eO00q900n40>@P<L80080e70003<H@@e080eQ000f000050P4<0m300000OH010000600048P30900@0008006406P0090083<0082604460P00<e040<038P00020e00O008?040000@0H@800@2eI020>H0h11106e11000000000080@e3900Q1g@030002?0P00@011100@@00000<20000<>0P0200PP3>08<20P00@0Pe0003@T00020P30B01060000000000803PS9e01@<00601P0me00000e18000<10P01f10S10C07PQ00<4P00@20R3TP8@00P10L08P000L@010020Q0L<1L0@080P4eQ11P40010008P10R<3060000000L66H06TS300P@8000e10007P0020@RQ000<08P1010032000?430008PQ0m<2400W90PeP1@m0<TP00eA00003030e30HTA04240e32140200144HP10S?2<30200@00HqsA04P0630P@H0P01g7010P0060N0006000L07000030003@63001e710H028002408e30PA000010P@0008V0V0000Pq1T44<082<P70200@0V0h1P0<D<018000<P1Ps00000<6XQ@T0P0006230e0262700940000060000404030>6PP<3420H0Se100P30o7HP100801PP0000@H0P00016H0<0P00000e70400e062R1g08L0000080<e10H0PP098002P0101004P1010480400g0000100000>4200200<Qe860q000f@R;0H0@N0eP100W108AP0<00@6e10PC<H0<001H00004P<60004061R0PH0002P0g<P3P@0P1Ph00000000Sm0<01P008@0000R000P920110<62010008sn1@80S1>PAT;200e41@007804P02e1H00e<8C0VS000H00011100H0HF3<080817@08040>01Ls170@4@00P0000L0003QH@<0mH0mP0100P900mARC21000P0B<1S1P030H02180SqA00000200P400m0C0P38P8Pm0L641300e00P00B0084IR1H080@170003400<304000m0@00P0200@0PP32P1N0r40L007B0P?04m02L0100000P?0e10070q422@00hh04000040@00181H024<P@0I28300028060@8@N<008A00m300007P0P0000801080sPQP0Am020004q00600@0000<00LB0e80>e8>H0hP10804<H01016<em44@003q033L0040800P800020LP@0@0800R@@@04R@00B00080008?@6HP320PP031@e188@L0h702V@21004q0eO20P0q1<n34000m00eP10eqne1>@R<H@0P0006P1m4P402P102@01<n8200000400HH0800@01Tf0e041000P03P70<0008<nQ3R0PP066fARHHe00P7020Q?0@48@mfn20T3718e7s100TA00P00Rt0e1>P00e10P1@0006m4P7100h000068g@PP00@<J00@@0020@000QWP150000011P3000@08eePPS04m1<0TC40@P0008000W900401mPA400P30AR0g3080P01e006O0P1H000P1@0004010P801300S1000<0Pe0R00000080000404000060P1220021033L02e3HP000130T10P0P400003@0000R120800H0SL20030B0PS30800PhP12<@0030000P3@0H00000P0<0>80T00P000Pn10100022H0200H0RP00080e97P0060070P04R14400002P01009P710000P000<0C4600R@04e7P80000046800A0RP33HP00130@00140000000e080m00800P@0H0000008000H0000@02R080@0m?>01028040000<A0>00002P0374106HH000P@@034S<7P04P0H080I0000088000Q0Pe9RfQH<07@00010@00P0400180000000e08f100000800P0m0@000000m027PI0P10P0000080<30000P00H0000344e1400eP@00h4m000400f0e<B20@00P00<PeC0n1P0tP406000P03@0000>02000208010P0H000P10000H207Q@802000P0<60P1e1800@81080080000P00@000124001712PQ@00S8P0200PTS?e0000q0e0028m8S0g3e021306040P0380000e0300000800000H0e0P1100P=00020@8P0200P0600f03000Pm108P1@2308P13P@004R00023020eQ0eQ9000010TP7n0P@281P3400V12001@02020<080P1R80P30PP130000L00@00e0e0RQ08000P004600PS1020170032600201f180200L080Q7P301030000R004e7V30B400P3200000eC0000>6000724000<200000@0e3P000S?3@0600000@0@00e1e122080008e086000214<4>62020800122@68e<00m0402?eW00P006800P0@804300qPP0?380020eO00084<0P01P00004000003PA02000820800q04H@000P@0m11C26010H00e?1608000H82@620600A0140000mP008@400?2e02T008Hg1@20<000002h00>0@0P3PeL00180e1s01008P00020304PC80080L40000808L000000P002600020mB0H>60P8640080P?g04000P3<0000HP702P4@0B6P00010@02PH608090e00000L0B002C8e0320010>1000q1@0000t100000@33m0000g90e?<20P10@200600042<P01<>8HH6H00@0POqQ40@0T4?030P1P70@00H0PL00001@0020e10@8<PeS0000@0O00004P7760000Nk040s0P1000<200P00@00mS408e30m<C6001000f00000@00401He84H6@0<P1Pte110P008002@R5P30410000H40BP34030001000HPRW80@82<e020P00T310001l8B0Hs@0300902000110HPm3>6d320TeQ?000P00e000<0m02>03@0100<300000L03100000008P09027020000H004004800002@0@H00q0@@4040100m00P002010QILP0?A068m1020@0P10@800N>00026PQ@000q00P00184@0V10<00200P1001<0H000800000Pf00P1463>800300C46400PA466@02H00m0eQ0040000m00m00002000LP10200em10200008@@L204400063P30000000P0e9@g0@411e0H0P8000P1<0@HP000ei10200643L0SC861703P@L>0002<m0P04g0Re0PQ0V4Fe01e80<H000N480sm70200g830310P0@Pe4404H40@<2@00040002P0e00P3040WP0e10A0@200400@00008W1@23q2<2n0228<420003H40>00000000204P800140Pe0Ce103H0R0q490HP90000S1604000f0PP70<0P4m084@00P3000V01P00P308e8P1PA40PP0800100002P843@43H2>Tf744000P0000e442e0000@0P3004H00B80PQ1SH0P3006Pe142@0A@0QmT1408002>000900008e004P02406P0R00300P30HP0023B@2P1PA00100002e9008000P8HB<P4300A8P00@0O0t0130@00400LH00<00@2V4A@P770L0P100e8QPQWf01000800?@00AP000@01B2000<0@P0080201e0000@2<1P0H07@@0S1600H000P04000e000T17200@@e1040@4>037400080@mH0000A00400@H<11H00R8Pnm000s103300000O00000000e10L008002P0P41200000128H0H0000060@010001@000204000eP00017020P@@241e00<02@010000e010800P00<0P0H00Q100q0P?1000g10>100000m00@00P00P32HP0@@00P@0V100000024@0BH02000T88T1000200@@09P000PP0009?06<S340e1A08060B030010e020@P00121000400P324<10801000@0P100@0H00@80010P42000Qht1P0A0004P0HP00<P16<80002eI8q380@40L@0P109900H@0P1N@<g34000000e1?0T0<1R14m00m0e80QW10006P1g71<?08@21010@<0S81e@80000P0700280012th1000000801mt00L0040@0e40PtH6Jg0P10n@8P329@02H04P1>O0234T10XPH@04441P>F0NPQ0T0e9PQ30000<e3TmQ?B20e70030P701m0@f00P0000<<2000222>S00@00V88028SPH0@0<0e00607L04@P1010e@02461P0T@00P06s0068P7000AH000100<B0W01049206e3008P<870PP3240s300304661e00g10020008L04200<106@80004P@0202PM0P0OPt4048<000P080002q0207000@0000040A0H0<00<HPe0010008R@001001300e30P1P<6>81P3600T01g3084<0001R008@0P<0H086@08006P7060<2P04000m4037e80340H0000O860P1@20830@0@004804000@0000H0P180200004001200104002004086N01nQW8000501380L@<0m30m1B0010H00>L000P<06000@0P0@008P?226P00170Q3200qH6Ie1000XSA880@0000010H@>0010041P0g0040<0P7P13P00004000008t320141001H0008180<0e10mP30000P00<00@P00000000eT00P0401N04PA0000R02H0Te?@B0P@014@68Rm3P090000000R@008@0001880<00>T9C20010410P80e?120280P03I000eQ0080e10e07P0021m0@006@01000000@P90@40007008e0002e00400A>@0PA@02800@V02011P8000040P000@<00P404100H8sS?01080304000>P0H@80emqW0002004P0mh008241H48Q0P106L07000<P30e?0Q40027P002000PP00140A8e000HD004004040P1eI202000QP00@L83044400008<32H80010H>0140g0@@LTnmm76P440000?@m1080>2L06280106q86P@4<031e<003e32701P9841T1001820@03404H004304080P0PO4032002e34mmm9000420104<20L@H00@8h<1n0L0gPeVQ8@>L008P480N0000808<2840003@0>H000078VAP8003P341>0P0800e001P800e02004@400<01@e10@03H0P38340184@0A200448@00300qP@0008R90@280n006110<H001e4<800000420H2000012Q01m0<001@q00800P0S01N0@0808@0010900002004PP00880IP70m00@0P7et0000000e@80000P00300VPPaQ0@002B08Pf808000<m0PCH0<0480He48110P000306P1P0Hm6f0e00400P1S0@00A0001H01000060000140000100Q0=8m00eeQL0P340000L0P900170100004TPm13P007V04@R10@R00LT00tIP100<08m40020P10PP00010284VP3P00401<1VPb00P00P0mP70006>0003260000000208H0002n3H0000040RO402B20>03000@80n@1600P7474HP4@e500@000N@4200<10P70002e<8P8W000140040R40070P1000<2@072P0P0QPP@4qe100400008P1040H008m3s1@@<000800s8@086060P0800@8L000010?0?00e80m1060000004800gh001900<P0841eP3P140000T18060R100080P9tP0008fP4P4mP@0040P0e0416L0>008H6<1Pe40@6H20ef0000000P0@20@<4020000LPh00e90q90>P30204XH0PS71111P080098@0eSQ3>0<00T1TH00P900002P?hP330>g10P00Pm0HPPW1e1008L0>4>L40804A00@2870PQ10000000@@000@20P040He0S00e90mW0>0?H006002076>1320P0001@P0P100N4L000P0hP00O0H46>H<Rm7401P<0H00Pm8J31I@e000@H040Nm00827N0000060000L000e1@eP0<3P0900q0O00200ee1013<0NP0e60120@8>0H8<010<2e00P100<H008000311240<4<7@02n0H01Pm400008A414@@0002e10408110066F0V800>0080H022s9e0210<00A00i0000280QP100?<0<4100860@0e?P0ee03800000P0008P0P0P00421@008804@01PPPP00P00@020P4@82<003@e302<020@04840d8@0<040PfP3RQe40000860010PI08@0:0P10006N088700H40P@@800e012H0P40<001700700200001080@800000000m02090H21000he380P00e1F0P0@0e00eP02H0e00000Q0100P100208H00P0Pr08A000018280t10e?0Ve000;8@>0P100@203080f1600n1060@0P30e0P000100000n0400S0602002P0@0000q1q000P4P100e1080000100P11100026000@P820eP01B0000203L0Q00@IB23P0430@q04L00PT0020003203Qf0<000e31Q10006100P8<gA40022>0H004000200430L200120e04P10000P1380q722600Bn00PAe1280000N400@000800000@H284873Bmq000e@P000230060000P30Q102200040P40<000H2P7080<Ve100828000<m00N0P0000e0<PO0PA0<1700T34HH0LP0000@@02<00000000001008000@00404086B0P0@0P1P0Q06000N4000eV1S0000P0003P00BP0PQ400OH0<00100H38000PI00m0P1e40L080901h40e30204e0@0P00Q0000008@0L@000H000000P74H0000<00>0410e0R1e003NP8T7T101240B0100P0009P103e0P0m30sm0L0020880@eP00Nm7@1P1P7q70H6003q@0R30208P1e00317S<008H0e0PQ30300P08060N080@00070L0820eSWC0@040Q1P70101?B000BP00e10@00064000e00H00P00210800e0<HLPn00010603@L0@06H08401R00P1Pn0W70Q<000H0P101<0740000000L000e1004@H000@22Pq400H0e0P00102020024P90m10e0e0L0020000@0000P322000P1e9801002R1004P@0e0080q<000Q3021QPt7010020O8P1<004h0@080000T000PQ<00R8864m440r>0080000P1C0H030000400I0000e0H0@04300000>3n0200B200010010140000mP0Pe00<0@4H00230<10Pt?P30HR3seS1@00LR3P0000P44Q400Q008000?0T040006088001032@001Pe00A00@80000Ie0000282480>0IP30?04000@000P06P0070e0Ph0P@8@0e00421<0008>0C2<36@@T1P038RQP00044?0h?0<000P020204100008H046R1004@000P00P10Ce93802L@00000104L0401020m00P102100P03n00<3P0RO04Q@e0h10441H0?0060PC<6<2@P100P96e1TL000s8Qt0004I034C000V0100@0007P140080<0004f00Pe1?@0000P0400000L00020000rPe00<@00710n0086T0WC8961e1700<80H0H404q0880H3T0QA0P10e76P0012n1m10e<0<742040s970@B000?0@T0003B80801m0003RAPP00s1802029e@0040000H09084e1<430100ABm0Q32@>R02701@801ee?80m00000003PS0030T140@013e1084q?0e760060eA80Pn044N0m4082I2@0H01000000>070Q?O<0704?Pf0<001P70@>Pt101V0W10e00Rm9073RLR30>830800e0700010400080e76260310004Q1e1004n30R17088P01010e0<0@e@4008010000?0@0@0080O01>N3081T12208200@2006Pe1<021?10P004eH0100mW10B0R1040X142442401008PP7L02R320004e1e0208e30P1600eP3002@01H00P00001000010@0e000100C0884200040000@40000100102HP00>2001080@PA0@e7f01@60000008302R000P180P1q000040000030000AP30P304@Pe3082m80H02P10202@20P1Fe4@P0P1B0000000H0000000003000f0000>8O40<400O080@P03PP0200e700101Pm102010000000180P0000D004600001P4R0803P01eT11T0040NP10L0LP30PC040@P@P1S0Pf7000806Q0000008901e100q?0600@000@00q000N070008P400002P1P@40P0000000018P3040D0P40L008Se0N1@024070?3060060e@00H0<42003079@0e1300@e5006<04;0800000120@6@02O@40<0004PP00441e000@<H08P0200P6eP00P10000228@0P70800@050@88e030>0P<48@7000040e40Ri@0e000602001008P1100L00P020004@84004020@H<PT12P<0800000000HP90W0@Pt00000010P4eP10S10230008B00?0000@093P08@00P70qH<@87H080001012P00e;0@>010810P@0P104000P010@4003088802P00000104O081H2060P0m000s110L00001071P8@P<0?00043P18gP3001002Pn02P1000030PA0@0000L00060S0804e00e40100006f803@L040m8100Le0201H@040000P9e0>m1NR080?0etIH00q?000H0C03e7>PA@08274P40SQ3LPQ3011g3603P4ee0@0121TS0L@000m06@407P0840@0P4L200@080@098004eQn04<0e0R30eQ1H00020@mA4e3B0008<@0s0H04P7000e32030003@m0@P34070S;1m04331307N8088Pe0m8022860<P10010L001<0P000000044@00002e1@020806f0<@0@0P00S04000020P110e10000>HP0T0<0>02@00P12830000e<0000?071P30mH0630202H4028001Le8B0840001100P00408001000020040@0@01q3e400000Q081100P0P18P00@000P10001100ROmQ74e8800040P012068010e?08004000P10f1060@002@402>0004e1e0A00003>H0P00000802208070000@0N01qPP?00000R0000e001100000@0020000021816Hmn4800000P200022A20Q10PL08400000310f22>00004@<00<040002012003e34<3P00P0080>0000>0P1A00q00mP7I00800R1CP0g102@004@7P0Pt0000200800eef0000031P3001431001104034040010030P02803P08PH00806106P12600?R00<0010000000600040PW@20<Q0P0?e0004P3?WPI2100000000P0Pn080064@H0eeQSX10@03Pq102>8S3000>00006001iP1P38P001>70n@0e0R002s0L034000>3H8481>00e3@P01020000600P3P100@R4004P3>PI210400P1000Q10e0>006HPP0en11P1e1C20H027T04N000<P000400He00e000143?>0WQ0P341T0TTL020007B6I@0m1080e7mP30400210<10V1011007P72303402002000e00016:1@02002mP140W3103P10P3H0<s470400H00Q00000eQ18@0A03T?L220334<43q00@N04800N0@AP0e00800?q14040<T?1q0P810204080O628342400O000e80?AB@2H00@2Qn00002708700004e0L@>70480m1<V0002@eS01P0@P00<e1N0714882qA00H0@@00q40103040828>>0P006Q0>0900@00600000HL4H0820P0N0e3P@02B0@48040P170000250P78H830P0L0e747200184HP@000<02P0B0P18P1?eq000024800000@40<4010?2P0HP<280031?01<P00082080082004008@00009PP00@0040H00204P904BP@P113?8ee000eqPP8<4000000PQ000000201R<QC0Pf?mHP0002000@080m0220@102200PQ300R0>0120<P0008840000N@00000P102P10000@00000002080I080040980O0@20@8PPWQ060040P100300L000300680f0e13L@eP1028@0A010m1220P300T00033201300000H0100@8000016e0040000@0030000P08100040@e0@00PPP0<HmQ0?400010<2040P70T72<00<6e300@2O00P0S3240ee312880e010@80P1P38000000634170200210I000<0<0<04P10<48<0H0060010P1@3@<g04@0>@0<PPe78m01Q<0400000440<0<067PH0174P720e<>000060040082B48840100080e0P30000e1007Pf7Q101610@>8T@0@0@@8P0400e80<@@q001PP7300ek2se4<e08L0100P00100080000Pq1H0m061e@P3040?<0P06080020060082L<0001000P00@@010800H40020@071024100sm0P0040H00PC00010800L@000e?34HP040m00Pf0001010101100001070n0HLm16001000>0eL2P10000@08B40e@6<0022@2P0g100e002m10@0@00000?0000e80<e10:7e00@4Q0P4300@0PHe0000?20m00<0P10PC00T3034I0020Q007060100eH20P93P00440>7e70@@4S00s40ee3?0076et1ee000eP@6300e00@400eh0@4>P14003020P@000000060900P101P00H00P000s0020000W3200@002e038V0<0000PH4P093P@00<0<6qO0m80230400Pf0<0>04nn0P00<0hP06600e07e@0ge30800030086P100800001640e?0P00<0m3@0L02080q00201@e60LP0P44?000<408@@@003000130k0080<80t3m804N@4800h080>@8gAH00e30Rq060P001H00ef97e000020200000@<80001<<04B00400000e0T800010802000e<0001030L400001Hm4Pe0204e100400007@0P3s100@P?000q1000PA20010q00Tm440H01NP00eP12g0000003004H008001000060P10000000P14I00Pf081R4020H0000020P0P0003s@60000000000800007e006t7e0008000P90200f7P428q01m830000@N010PP000080902301H002@04A02T000020860>0RQQ?I03409e32n<30080000440138001s0490P0@00000@011f?e10T16S01<00PA0004040<0>s088310R0m100N0384P00000PtQ420>H00S00mtm3<10002TP78703Hg?1PW<00e74fW300P12B0@H03400P1P00>8P0@<0032e40Q@Le1P01<We1<@44P00040600086100320PC0A00m02q1110002Pe10004eP9184P3Q1s@2002413P103@q7202000h<8C616003Phn0e0200PO20016<P1P002s6q80k8XC00010s00>0<8P010?00L00@2000266P@00Q0e0VP104P018eP304H0@s10H63301qH4402<1000P4eq72H00401H0L<1N000P1h1P0e904140064MPQ0206e4qI0s10C00f10N00L08000V7s00B60@0008P021000000PQ10P00000P02>>e0@8320<1300e18L00HR00040Pn?7000020A0mm380@001R000e4290004<0Ime00e710QM4e1030P@00H0059H000H1q002<0B000HP02400208000100100400043000f0<00000P8P10L2e0T00881TfH60V0040P089006P0<0V000<04120<mD08m@000<20010P0104Q@00@m00110H@00q18Re90202H007007<04000020218<000T00>8P1H0P10P1000184P0e906m18R@4L0828@000>P0006@00P10>003200PS0>qA000L40008T00e02m000P00000@R@280020I060Cq00?Q8V0070000306R0<1H0406L@000PPS4P300q10001P?P0<00Pf8408002000>0H00q000009N40>0P001Q3TeP12><6008q8@e9NT1000000@0@P3s00020H0NPQ<3037I01608008306T000e0010H00e000T1640060288002P02<0T3000H0724e1B@m00q30@0Pnq80>0e000004m4028>L@0HPeHH0<4S30002f17O06P1006<@00001200?q0100004824<P000021S0004P08001>000404?0B000@00011001P0>04PQ30e00@00H0@em0P780100008P0PS0N804m1eAL0084H00A3R1<L000000q<e0000@@00q@0000B00H2<e1PP1000S7003004082L03080090s148m14V0A02300q0?0S30e0>0P1H0B0f101r000PC0000eS1404q008Se00m80>eS4Vh8H000080m7m3004Le<P8000@PeA8<16P81@200eW70401002@B4ee21e0@04R1@I04m0302080q028320008P02m0L80>00QA0P0?060911C008q0@00071080efW04<@m01P00800e1<0n<P8R00P000PP@<00000@0@@eA2e001<00P003Q7201000R10@0>20003000m02@004300P0<HRL08000100P30040P100600q8@000600@00Rq18@e0R4e30000e04Pf029<01000000140080040@T014P1P01S0PQP30>0000P0210e042000000<0010eT4302e8HH0s00000?000200000000420fe04P0600ef0Pe1A000T0PT4000Q044@061<160P00080000H0@00@0020V3P00602UP3@<000@00002<308P94P0000000043304P10e4H>QS807@@00091@00P3B80QQ4403000SS00P30000e1000080SP0>00hCN10001Q8Q1020q10800000@100@0308a0P180Pe000023800@e0000<0080000S7A0P1000@H00106P@000=00@0P02@RQQH<0W0P003100>00<0R1401T0Bh10B0<Snn10240e9090P08000000803000HP3@@80P0H0N030018R0000<0000L00084001OP0210>0@@200200I008H0000@000P1f8<0t30302020000H0P100RT06R10S0001e100HP080f00@0000000e060P@2000000e0008020018V0000<0100Q04004m00C0T3P1OPeP=00001020@8P02000000100<PtH23@00P0000m10000s482R3003002000Pfn006B00m00103@00167TC04P0400>04010403@@4101084RP400000000@R<e0e7WqP7Im0000000e<P920040002208s7PL2PP1P0030I00PS0k0<330A030@600PQ0V@04000P14?00000281m30H004002@4020@02@00701080>002@020020DTh1PI>7m108e0000H4@RO412P10>@@<00@g10H4421R17?4@@0060608030e0VQm9<0VC00H>04H0014<00000600e40e<00H0084266P00m033002290000m103040<<22P1048>0@228T10I2SO020001B@m<010002mq04A402H00H00@000A01023q1sf0P3000@008012000080<0200P0e00400007000QQA0@060000R100000007eq4m<64020008004<1P32e02s000@0A0e<>00600L0e0<0000@P40100008180060q1<Q102000P06@02T0001006014P01m008000010001n3000m02044R0P10040>T00PT4<94001120482073P06q7P3@0h0e?L60608@0e0L040Pe0<0B000P8082000@202P00800P04@@>08700@06P16010P14@00000P100S080<e11@0@480104<0@T00000@>00Q70T00@<03300e4603@@H2BB<L8<0000m02n400n180q0e0e1086P000002P040000I010000c0081>P0?8180n1e2PI000A00008V?071e0P<0031380041000102002B000PPm01P14P04000@00L0<H8HP10801130Q4e0@0q8P3030LN0760007q02000>90600P0T1080gQm700<8@020P70080C001L440<0P?0100323@L602040601020000Pf0@21eA4000000L4Tm0L00e012@0200013eee0T4P38H0@s0>O000>e0Q000060420P14700003140P0q004eh40P10H0e160048H0e00L2080099060<00010<01<00210TS0Q6<00@00B@0eIL20R00<00:@0010Pn0m00@SHef0e14P126BP010f11404q00@0>00U0008000X00Hm300003@0P10006100e20g3000000e80H00P00400802820T700<001800000Pt0<8T10800he01300H0q000RfSh0P44012sSP00P303<18e0000@080H00000P0040@00P00L000S0f07060000S0001400e0P0@PQ014800P10>2W91000L0L8@T00PO0000R0H40e100?@0@0<102VhStm00<217OVP1e02e3>081@P@8PPH8@P0400e00<0000010P000L0h87074400200320000@40e0P11>q008001VO0>m18B0XG0eH0eL000046P80P7mem000830P38t1n900H002N4P2034@260e700H0000000sP0@800>0R080680108H0P990>04H02m0300@>0044e1PS3eW004H401O0qm0000m120804H0P0P000n00OmPe002220120V1@>001@@0<80002m3441P?00@040000041000@P?H>18@g0612mH003e0809e40P7640eW1090PQe?7048008H01n04<000ee1<080018e00000e0<6@PQ1P43V0A0@40@4L010eP48002PQ30400>000880024343800PPOP80@@P041@me8120004f380040<0@6h0100Qe<>008003PP3e174000e92L0<0e0<e00000P08400VO00VW1f0P00148m04qf7400013304P0H6000800>60<Q1H0P@m100@0P180@Lm92P00041<@40808440<2220310>10901300<g390PP0424He@200<P90N00100<104?00s33h0TQ0300H0<0h<01f0043@010@<010@0HL80800P8TIe1@0L001@0004600260020@<1ee007008P7Q74080070g740Hmt180e8600@mP70PmSC2LP<300630<?0Pq3068m07002F8s0sef311@0200002H84004e<e01004169PQ9mVP00300040000<4000PP1P0@01000e1P080@P320sO800P<0@0I0N08P0P7@0P3R1<011406N002@Pm304He000P7WHN480210001402083@@P104e7PP1004388017eP170S1e4?00P0<L00P01@00001<00P0e010g0000m?m0008000A0000030<Q1P7PQ1001820s100fmnQ08HP100P4Vm0<04<042100060e300n300?180200?e1@006QP10324e8010e0Ls820100<H4410H010000@P0004@8428000Qee000@000H27e700S0P3HP06260emtfPAHPO0>480m0N2980446003q1P700e10P?010000tP30804PP00LP0Q90L00e0>8600@0680010H0000TP0P0P08@@40m404tf01010001040P?084003H0000000@TCeQ<8406400004a1000@L2X0q10O80P1B@40@00P06P?0@02P000Hi00@0800e1:H420P@410P00000P14P00m02HH064P3P<We0R1120e1440P?HH<08000000000@03PQ?000?<00004802<P080Pm030680Q3e0000P0P04060e@23110He0202900P1004014Q000P8044@P12000H00TO00800P?4e0P1020fC401m<@L008000001f01P07T@>000QH0014400091000000000P3R1P00000000804hP@08702tP1244H02P000<400W000Rm182P022010@40470P900PL0qe01020R0000mHR80m1006<01A@e1W?P0e00e3fP12<400003002100P010420T0080000010<3000e9PdtP1000@02R@00<N21?1H00H2e3414WP70000<6P1IP0eHPqe400R@T00300HR04m308>t00@@@0S100PX0P72Q1L0<Q1002007@4qm1S00008@<03100000m0000g10Ig10000e40P10P9<g190@0040066247310004>201070PI4m1800TO00@801LRH<TO0@<e10e@00010H28H000RfH0P13230003BPWm7P104000e00000000e0080020@07000@064P100@80A@P080000007861080388P000600q802P00mI0P8000LPn4070@000H0348000840@00062000214<0002@06@6P10H0@0S00401m0PP0200100S060800000P10000010P1@000L0P3@000833e0P0VI>038100010eA00902BT7Q007P800004PL@0@@00e1P0@4000000080006P0<@400008e3P0302em00090002006140H00000P1010@e00@1P10880S1P020<23e1217O@068410026PS03A08N0108P80084000P0e00S00H001g00180000H300000<L040<2<@B@028B0@P008P0022H0000P010000P831@H02006Q0004a0P0008@P8040470<4H800@2SPW342T0@0e@0P01068040000106738000T0@20@010e710010?4000L060ef020P0@008@P102PfP01001160P10H0@P<0000<0f00080PA00pI000H007340HH00e02P?1H2000003010006m07200060<10000000@00P00<01S0S10>0020mP70PP000P3tL0@P00H6eh1P3001840018@0PP0L0H080S980010T0000004PP1>3<0Hq@0e4NP70P300003403L09<8181001@080002H00efT103@8001812@q020@H0?0080000QIk0110@e?R37031088<400@R0P70s3V0@0StH006800P1<10000487H0s4f@Pt<@0241@0P4h00>T?0q0B010P110@0003H00PS1P80000008040T0P0P@0R00800601AT04000e360>0424@8B4803T30514443P0S?A004m800Sm100280020P102PPQ800P0PH000P0@60n0T1N00eP3P0e4600@4hPW010020812H00001T7P0001080@<02PTQ8000P320<2000@0040000709100414VP<000<0000PYQ000q0000e18>0@012000gm00000R30A000O0@e31004400ePmt17P10001132m100000?0104C010080R0@2900H062@H0P00eP808008U0P100<04q00080>101081P10Pq000200H24@01420Ptn10600620C08440@e91000400P09h36e1e700032<Q0208000hP0H0@00001800480@0240m0m108eI0<2T000010P0200002H8<0<1<4Jg01em080140@0mHPQ000Pq3306144000PL<0Yn400@20?40P00P78010h0e014600080P00<0200H2>0018P0004000@080@008P10<1H00003@0=1m1000eA8@0080Le80em14P08H000H0P0TH0m30N62040800P@0Qn400P3P<00e@000e120203P000000e001080030L0000e<430021@0000T@H21010H00008030080m002@@2000090T0H0em1400IH000P@01ee0e40q?2003<201301t08301P800S0880e740402P000803P08s080022V40e@PO80041000000qA<73220@0000e060@eQn0L0000@0<0H06100mn1440A40q00n0S0e0e00e?4P07H401V0001T101eA4020080>?440022002<07P8Lm78282228emP0te06002P020F0R0<0480Q03=0eCL2P02Q0q00400<e9@08100P<10>0Q40m82t173mPm1000H01<H81A4A20>01P1PS0<P0082<N<00W7430780600qe90N32400P001Le100@4P020a14000TP31Q7K0s7000@01009@002>P30<e0080001T0R02e80C0<0mQP1000H00H08QC4R<0602T1P100P1PI0He<00Th04@H0000PI@004400000000@0100q00120H000102170PP30e1344@01@202006<434He00P012P0021TP1020e0m7030@0q0H000R?<48P740m3614003R?0@P7<00R300000P0PAH0000400000000400?6P8060@00003038Pe0000034000080@40060860H0m0010;09020063000P0s71?em1e1Q00@P4L812?40IN0Q4P030?0@06<@0T710000P00Q04P02000?P000020017P1000e000e3030ef1000068904000@0PQ71000N0e006000g120H>080R10e?3Oee0000808006PA2600OL0010P00H0H64<2e4>10806600P060H000P4L10c00900400000P80e00000<S318e@m0n0000030R012P00P000@48061124>q082230P?PqPPP1000000060A048en<0000e00e0HL080R78104004802802H@00PP0P1?1P30R0800400H0e000008R038P1P4120080203000eP00200e0804004m1m1800706CPmQ01Q002000>61R00P0f7600001@P1eq0@0P<@1f02P0H00P01m@0Lef00173e0001800446082800@@0T8@8000m106000666H000000420PQL080@@80@R@TP30<3ePS1>R0@4240s302000006600086L00@2e10e0eQ18000H00010QI<0PA08163P000mA0060L0q1P1H087<A@810013P800PO<6<800000L060SP3060P8000et732830071020Q@06003021T780<8020@0m0000eSOe1e11m100e0800P1V<00@000632f0PPh004080L00C@028<0000002H0eQ0PW800810P14NP70W19441000V@8O>0180004C03QS0420020P7T?@0m@H4@20eP500004P7P30P100ePe00024<03e0000Q7Q0e3se00401H0RQ002040000402@0eA0048000Q0010706P@8@0400@6q00NP0A80400P724H080074P014OR0eA@LPSP0H40P0@00103041@00P180000004P0L200e3800P0P080<H020204@60e8000PfmI2410P10P3040000<000e00P9<2T1@800S800200L000000H201000eP10L0m3301e03000800810828400100e00000P1@600P380000088>8H@40000e3009001PQ7<T<9001007060001@00011Q08<246B0007H00200H0P0000@P00100PP04q0P?2810064000220129000N0020q00001O20@000060@00>81H80@0000000022000T148000041@0006@00220200e300m71L0@00144P300@0P0@00@P1010QQP00Sf0<0m120023@0083329P08nL02<m0201?>00000@008@0e?03082e080800P04000040m1102040000041804S0000e900H68e0q1014<f70000P0A0@@008221P7002g0H4<320021@8000340P04Qq0S<0@6R0N8P30P0L0e000QH0200200H0H0@0P8044000mQ1340<0000001080010@P01B2208P1m1m3<6e?0e000fe@@00@<07200120e1f?946H641e00@e0H0P102t0V90>L60HehP1P1q@@0002e028060H<0P0@001@476088Q3=@00P0Q020360001<e01BR1208V70Qf9H4P?Pp1<0Nmh00T<84?400?64P30t10<m?m3e100e0H0Q308W0T100080APqe0P04mC<044e00HHL0P<H60800208180m10R10@001f03006AP00OR362610000q00Pff<080L080>PS100106644P?<<P90@@800N86P100e@4TP7606043080e<A4Pe0PP00se08<He1@8e30H0000f000m1@0e12610<002207P01RP300V?<0401@00P@0PSP700H@080<04308006640S?8801H0@>00m4H00Y0P306850@0H802<006000100090<Q09BHP3e0P00@00801140e1Q100>4>4004060h0Q1600000@<00m10100080WP700HP0<0L286@0010092P?0H008P0<00e7@201PS30000ePPH@043080@00801000001@Pe0002PP4020080280010C0000e00280L<Q003?0e0B0PB00m10P40000tQ<021018m04H2<0e10010P30?000m0<S0S7@0q30q38000PP0e0242048@00001<@230@P0mQ000P001P00q0>000B<01000P0R0000<002680@0PP1P00PI00?@00oe48030030010030001P03043m0009m00014>e003004H000000@640m008P04002<@230eP1<@000040q010P00200P00016000>000040H640<66041P000O00s004H0088R00L@0400000800P3H0O@0020m1001040?0?<00P80010@060ee000P34P<0H@T70eT00@80B0<08334mT0602T0020005000@@060P<014000000008h<0T444000@@600800<40P0PC0<0400@@041Pe1000044000@0001<P10e0H0@0H00220Q3PQe0A0e700@e@X1@28s10eP040620P70000Q00HH0>10003a8eA000004S73X743000@@<6080<000gIPS002m10000<08mQA@00<40002000@6014T0@0000002P003P4P10000000010R00L<01e1e8PB016t0010R00>000204420CP1<04>02076P1020800P8<040P081O@P1003n3P040<0@@R3P09m8020609P000@8000<0<08Q0T002V0020000P0A07HVQ0N8@08700eP010qQh10200800000TH006010e0P00004000T0@0001000111<2>000004eW4?0H44f@TQT0Be000>N074000>800080<68Q00060q10000<018H00P0S11@000400m0g3PP1SQ021814P0100@P9<1308006P000040H0R1680009203HH8000000P18L0e440P40?00P100Oe070800?80068H2q9090020<10002>06em0041S10P0000004040P1262I03824s00030@60e7800044100800He3A85410A6Pa8e@P400B001@04P002P70<0P070Ph0071m00A00H>8H20@0900P30C0204?00PPA0422B0P0380PA004@e24>8e03048B@0P7PH00eW<08e0408000000300641020PP9e1e82en101e080PA0P4@8eQ1H00S103Se40Q000200P000K00P3@0030P10040e007041PP7@HPA0@<0h<<000000810@0P70P0004B0@00088812000000<0m14031I211M4Pf1010100PC0P0P100APQ1PWP020800012000e008BP022q04RH0000<00Q070<10P3@00Q0Pm1RP10C840A0R00440003010P1P0008800820400080e180R0A626U0000<30202Q?0P103403010e1S@00@H0a104P0@@8mlW024VQLP00090000R0<6821X3@08270f1220<R@>0@0V138<03<A02040P<<0<000eW02@0PA0e40000046T9100@e3@V106:0P10P0010?@P1>f0P@I0m308P000<0600P<4qH004e@P000>IH>1>203P0@04010740L41<@046310e07700qQ3P0@80H20@0s01P10A0e8004000>00010m10gt106@@0Q0P0010H00@8I840000301P@6080H0008>e@000eP10040@H<3H00202008010>0@e028P043310P08000HB080000m3000010P1600RI0@<800280<50m00mO20>008Q101038P00m@1@@04<000000<0@0e300I3004P9eP0P14@B08600@P0400m?00@02P02A408000000@040@<P000@0<200002000T00Vt78e1400L0<ILHePfC04L20PS38<049073@e1300480PAH20PAP0@00PO@402@g0e0P18e70@>0e@eQ400m?87P0V40410@e000200@0m008@0g01?0V@0000000408pt3<P3800m08mAI03f300800037mm00?07R0e17000001e0e101402@00N00000P8P02000100>0eO@L00Pe1L20Pf31000eP800000H4e3T80020220T@488P0000081<000S0s0H0H01e06@0000P001<0m40@48V1P100P120?e40201804004<0004T08T100020@0H0ROLHP0P31<000f3702R@0N000S0t423L000208070f40H@004808@8000006080@00B240080@004Q00001P004OP300P328Ie80000H0<00<00PP?610mh000>2m0P96Bm@40P310000HP?PI20@T00PVmq7>k80H0000P02@>0e1080<9<PH030000480@0070800H1@P08P10L00P100Lm?P1116eA0A00A080q00P1R1030C40O060>>070O30m047eP1P3e000tP@20e410P4e866V8<@040000t@L0Q3@000N443P3018080040870m08F2eP0Hm?6@00L20PmeN0?0P4P10P@Pe082q@000P302Pm40N04060020<2PP009P01078800B0040e33008010000m@010008W00133P30040000001@0100080?@001qBe1KHm<60P0LP1R8fm1802803400@04HV?@0000604S010H40310004HV03H00013170800000@8@0200@<300008000P30<0000820>A04000008SA82P40e0O200200H2qee00S00s01P0m0100?100000@08H40080n0<P0e000P680110028CP0me000026060102008@0000Pm100B0902003080100040P0040P0200000<01020n40@604@4mPe10e0@11340eP100N230P3000H@00000f70e000PP1<000010100e0eA60H0B6@6<2800e8e100000084L400080f1800000L00P0<0<0N0B000000400e80e70800ePmWS00e1g104P0P002020@s000P@00400020PP000f1801001001PnfP0000@V1Q8H>040S107000000H0P0000e0PP800000200e08P<047s004102040R84e10H00QPmh31000P10R0008004182H0040400H0@000018002e9200<280002300000e314e070<83006000080V01000@00P0100Pe9000RP@0H04>H0083@4040608O00e0210Q3RnP00P393?00880aI<000620000@em00q0AHP0600402767000Hc0AP120100e020H02200000001402020@0040040VA00@0P00409>0@08e4P4006<4Q10He102<01Pfe0P1Rf7O0200P32840002P030e0@0080PTP3>0003S1300800P020132PHP8020e4220000002000P040@004000@430003019000s0R@H00P<00>Pt110X180202@4f1000PS3e030HP10@4P100e73001@4000P4364000030300H08000806L2fP0870P90R@100000210Pf0P0004000L820t0002N0>0s00h408NH0@@0q13400P10010<23000e71P070m0000000000<1000@4H0808140010030428000000L00T3gH0qH0PIH6A200000800Pe1m10P9002H046g1010<1>0V0006<q9e0@00Pnt00004021P@20ef0030006001000020000mQ@200060@28P006@000086810000R8P000000@00P@0<@00000PAP3@@0P7@0H0118002QW0S040<06P100??1P000@01B00P?8H40P140eS8<206161000000680P300@00V004eW8Re00@0223H6?000P000010P00000m110@010000P3@63@802e9006@0002P710100<0>@0000?0000L001007e1084002<8e3nH0400<00@430HPH80O000@0D006nh1004080682H0L20LP01080P120604e130P0H000006800P0>0e000<e1h40@410>1@00m0P400>@041H00300>0100<024@0e34m0000<00PP707e1e3e0H00L44e6eP1800P10<@0@087<0P0e0@002L00H<e10000000000480P0110P0404@TS10H0Q102008e0t090Lm003n00S10>02000@s0P0n00e100P76041c0603R7P=e102P0X3001<200700000080H000qP1200@H0<LPA0080000000<0f2000@P142<8m70e70P906400P1P110<t108@P140086V?P11T1P1000P000m7I@80q1200R0060002HQnS400H4020000010@0Q@0@0e04800@2?H0P100181000080;4000mQ183P0m0P0600000H<00301108s120001809@26200043e000P700PQ01@H046P0000040000@0161SQP8040000010Q020010e8L000@05e4010000200000000000@P10200T0P1400820eP3000200AP1T2P00P9Ne380000040000060PP0030q000T<0300<0000h8000670A80e0I81B0200P020e18000P00e7000000400000P@0<80@0A00400118000P4000V0@B800PP0e<00P1Oge1@0000000006@04@0003RL00@e8P128m004Qn000N4<8200P040400080P00P1100P10100>002Q00000000@008@0300800m820<Q10P88000<@00040f00L00e1t31P00404P90e03e0<@00@2PA00e01m10<e014010>P7008023000@H000829P0030000N0600@80e1P1P000000XI00068P000P@208P400004800040640eP4q00ehn32000@m0qA08e30060200P010004P00@2000003060101H@P3010m10@09S1P100010@004P00H2814221000008K000>8@0300070@00000060@00H2640m00T0@0P1728400004100P14401>0P0000400P10002000e44000m702P7P0eQ003H0P00300000f0P0PH404000000000013g0e420000000R0P0811@0DH00S0600<f1049e002>P@0000P4000P1000C09000H2<00P0<10H400P04000@00<00P0e008gL2P0>R4e@82R3032H<0030PT1100P0@103P032P@04P02908@01P00P0021410n36T4tt1@46T102H0T0C<0e101P00L0PPe76PfP0H30e0L0010@00009>00m9e00L@0700<67H@@00P<00He70000m1?00P00e100004R02<0030<00e1P0I0080000PQ1Ls0Ns3P47q307q0q1N00m1641P080P1S403eP1@08P0q30Q00P0003@04LPfP0P200804204e@00Pm00H0B<0<000L00P00m00000LP0000002L00<2P0<00e000eQ000L1BTh009q936@0a1T0P0000?0002276001000@004P00PeP4P0P4P04@L0P10P700e040000100nQ00e00e10e0@X00T00q0100060400100IP3>402100Ph00P00000LV00100etf7008010100001N00@00?2070000@0A0A000H01011WPQ4080P300600h14T000000430H004P12@6@m10L89600020307@0342@03W0001000380080H016e000P00mfO0P8030@01000@008P0B024P1e0@0S0?0801<00W320P0P0Q@200000m84t@0440004A000400704@e1008H00@00e00420080@<66900A04070B200H@s7P@00P00P3B0P@P020e?200P40002PP7003B0@0Q7200e3@00<3200PP1f0000P1Ae9<L00<000mXq3889@e<P4h0000@e0H000e00060000eL26206080070N6@V00i1Q00>00803P0Q0e020P3T00S7@0>0031P<4200@gI0P0P008P02704010e108001PP1800080PeP1803B9V00m0S9402P104400q00001004SO020QI000P74488f1TT0QP08008070231e940P3m18P7q1?m0>1VC87T484Q@e01000P00>0e810eSfP000210D002000Q03103k3T80m1614040300000qPHP0P00<2q000R1006Q7m4@806mP0h1000080q0T?7m9H0e3f3801P>180>@s3m?06002he1O@20010>0P100efq10000>0P0040P14Q410S400Q407216@00N80260800P001106m000T1<P?h0P<000<e1074000R1PP00t3s1m<e1g72010e18@000V<300086>P1H@400m@>0R0000P01H000N0200<<PS0003g4<0Q080>3080006<0R000<1400000@00P0L0<P3T01H02q<e1040000020000q36008m12<0130@2H@000q82401P@<01H00200?70600I0P0001<030301000T0803P0X01I0@N60e000608000@4620H000P000110>P10P1A0T000@00834m400010P14000s32L00211480P00m10<;020840X009P0>6040><@P120RO00P38000001n0401000g3H0@00000V0<00810q00880@080820eOP00e020m010e@0rQ0n3400L80Q<00Pq30eCL0>080301ee040>H80H02010A01<>34e78808802330m00000082t1e31110R380P000L007802018400400e00P88206100H020X110P@2n12@2>04eL0e91ePHRPP1H0H000690m0e4J000mQ0L00030@0800@68>0010038mP000020@0@0P1PP3<008007008004@0g0A<30104000001@0000H0@030?90q110m30@080LP90g1281I4P13000810q@gt480h00@e04H0000m00e00L08@200@400e104P00C80@04@P0P8000281028@000038A<0P11404H006B000040R0070f0@000P3TP0@8m41@q06<0N0m00270P30m@PS82PPP1P300e<P1080HSQ3gPQ1400Q300P100400R30P80e00080P13e000H2@PQ000200021406He10n@00@6011P10h10@8B01TP12em72em0?@0N0m00230030IPQ3f10Pf307000mt3080Pm3>RP3300003m1130P9e823V0O0mI0000013e000f3m7R100V0000180<A@20ee400<000e00S70q43010P06P8460m0OP3s0eAH02017e0010@000P70L040et30000e10619H00001A03707Ae00100OPKR000030Ph10034<7P007N0000R1Pe04F0@08008000e06R42266q00004P<8m001W01qWPOP14001H000eL0300000000Pg000R00004310110@030T<>9CP00@00mTCP38Q33@0300070000020@00P0230Q00E0400220200e04P001<q<008m400He10272080P30ST300H0120<P00400100500020P10004300242002000qftPP0e08PP3P3eS30P42010?0001060P4L43007000@26e02000@0P10PQ0f0m?000m982B032P14P10P3440S00L03<00P@06P31840<007H020484180086402460mQqPf100000<27P0200028@0902e00400>00240NB00000PH0000080104R000PL002PA00286P018000P1m01300000060090301f0H0e3P@8000<@81m100700090<m1@011004<004>P0000128P1000000<04<002m0L340@P00P07000P?114PP00180@44P00282P1S0002P1e1S3080000440>P08P37eePS0P<000mPm041000020I0qh3101000<8q00>e100P10@01R10000m04800081<640000011B004000170108010P480067@00CV@00003@R330002008406PP904>em0P70O0P0mQhP4P0R0040B0PAs1010R1C0N0000000Q30@47093100e17A00e8246<P00@224S800000h<268@R3047H01V7P10NLmQ@062@T7Q108204H806T3@08gee1033C0@0eSSn700P08801<01030000PS@4m006010270P0?0A230AP341308I>009T000?0XW@20000B0LNH077m=6m0044T38L00W0060@07P01420VeP06H0eQ900e000200H0P10q740P0@001@800200?@03e0000?P3209Q09032040@P70100<0s00B<07<B000P300q020qt0000m92e3008326@00200<000000020L0P10010P3744e000400P01000000090001Ph800004e00P10009002P0R100004000P18IP0<BT000<84@R300PC@080W00h1@00>12P000H2060020@0T00001100001P?P140020Cg00e0<000e00<000148000m0SA0@P00m10P1000A606m04010P0407300gA0P9n0000028P6T0000H00@60100s10>2230H0800<0020000I080000000@490P0P4602S00L0?m00@04<00814004189Pf1PT98mAHef480P118n04P100102?P00212Pf014e000800H@400e<0048200Oe0?24001P000qm004009f000000000R0100P00<@460m806e000@48@4<B<00<000e13PP9qnPf@R8120129o8<<300710nP102020f0<40180800@@<00P?00H8200>00<000800000mm0@006?f10030P00H401002100P@80H004S080000@<0qP0@0002e0Pe1@s9Q0NT00100>1<@L8B0H01000702090PAH820>0024e<08@09000006040H800012000He0000<>3e10P<0880<40P0P0200P0f080007100P10SH2q11@0001000H0@@000mT1010821JP8H0000800000030020AHN8H006PP70P@00020000040T@2000W0e1H000108>2P100P00@0080e1P000Qn3RC8088?m0000<SA<6>0e00010P0@0e000P@61220000108e0H00600100232000Re3H@B070P700@002L8<0007P0010HP73H68<0010HLP300001@0P000P001083464:10@4Ce700Pe0BH6H0P100Q00A0TpS4e0@<00202000002000440070@3000004Q3q000>203>00H0@e0H0@0008000<0<3@0000eC00H0<00011L00000Qm360e20@00400420<0HP000e<00P100R00@0<1R7P0mL0041008000>P1m48P0>PA2@04000Q701008303O01PP0P0P0@e8P<0200001008H@2t11m00880N0<0002019162000e00800>6200830000e00210120P0P80P1Q@mH0<m1P0@H00L01001690Q340H00PSn7020g0P72<@e0P00800@04g9210000f060H04s90mn0040P862@P001?084300q02800040040004310600P81402Qme8P0@0PP00H2e30001<0310001010<6L007W0782@V0000<0@00@>000000n1810mPP3P7me0<gC@Qt000P0062@P0006000e00004000000P000<8V10000090<036@09000P0610H4P3P00100>280000@0L4m0e9S0800@0000P@0800nO03000012000<0m30>qh08P3H27I60P100Re0@<@01T1e1000H00Q00200000H410008000H020002000T1<000403P10300B2000000026m80e30@0@e00P0e00800fCT100P13800490m700en1P04006@000R0PSP00<m0003@8000f00P00300000m02000P1000100P@20@00Q<@00P1W0000602P100@00T06000e18CL0e1@0K0P0H012S010e100e8QT10eO00Pf301800<0080P0060f0<0002080020e40m8143HP10e020@4030402ThQ87PH00AN000032000PP00@200P0P104100e10Qm0PQP0n1P<L07020PQf0000m0P31@6LT1h00080mq00H0001L0R30000010@0468=P1f08@240@00300m0R0026W7R860A@0@40400220000004@80@P0011>000002PQ@PQPP134040200001A00C081R71H40q3e02080mm804H012q0670@0e0;0010?8n12P00P340380@0280H0016P7PH0000004000002448000q306@00030N80240701A010P32LP0@0B0<00H0000<9223080030000@8P100400@P<0>01012030200>6e100m00000008@0R8040007e8481000000880e0244004@800<020178PD@28@21000300C2qH0R400000m0<00LA10700@002000@02020000m000203400020<f0H6eP00P11@0A@0<@0Q@02808000810010000f8008600PH4q908L03P1610Q03@002200<40RW0@04HPmP00I0<00>10021>P80s000L400>0000010820V<H00T80S000480P0h300SH<6m0Pm000080R00@003000Pf822e10PA@4qC00P404226030600@0002H024?0080000370@08s1000000N0122070P8@00@0@0000446410004003021888@0Q300P804e001003@<0403@0eTC000P020P14@@0<WP00210400>430200e01FBe0h0080H0@00020008q100PP4m40202P4e11P0000@010140q<0600<@e001300L@e1700P800R102002h00>f?00P0tm00P0201e8H04q300P13h40030@0208e00@04Pn30H0@680000P80Hq3RP008P042460000AP000000313<eq90170<0eH0030HT1e37T00A40R14001040Pt3>W0P3Vf00T1402q1q04<200P1640@214P70P9Pf00P00f30A02i?0000010<e760000004S1>0000h00@0@P4302?0P18130H0P8@00000300100014001:080P000114VAH46P0800000T1m0004@000q88871<06PP42S00@04R00004PLP0P001680620@P@00040<40@0T3I800073009002HeQm@0T8@00000600100Q1000200@0P80010043HP?P000080061e@002000P01g00284<PP04P5e@00R060T408P112P13@2P30@PO00080460P00Pt<0407Q4P008@00100@4H@<0200491@02e10008@031e0@3P01860Pt01008HT000P@00300000C00028@P<018P94@00P17@H488P120P1002P3P0D@4000048m4000tO4<H>890000P002300<HP60?024HC000000H00P01000e7P018<0P008008@P100PP01640100A02024PP9018003000P0@P10?08200eh000030000H0@208ef70006?4t1<0P000000?>H@P0e0089200@00R0002q0@030600e00000N00000008PPA0981PA2<0000@@00<<PP1P182HP60080000040<402Pt1004R104080P080B04A0@4>461L028440184>m@P1e302@000000Q10042PP020@05100HP0n000P0L00TQ1000200040000Be418@P02T300eP704001<004000@<0N0004R00<@>80mT040000VH4801P9<@000080NPC00P302@006100P300<0@4000h>?840831PQ9106t10413020N>0P000P0mPH000@04qnP4QQ1S00P0e0080080m3@eC06W014qO<0m01000007f0n@20@mP300090B0I4H07@4m0@03002>30@0H<000140<6012000t7@0e00009060Nq1@001m1e31P00084sQ7N0PQW0008P0000080e?Pe14860?0W1740810C6@0>S0n@<8@00Q100A210A0H80P<90g080218N0PP80800140N01@4040V7<0P000802L0P0C00@@m1P0201L0q0h1<400QE0@2@P0000P00P92018@40A0602V083P30H0sSff1LH@06e140B80P@@0000800<3HPt1@P1eQ00>8PC600000H04I40400060004@4008P8Be01P022169V0Q3H000170e40200@0N010A000004<0060P71>60W100WWth7PQm0602602001Pe00e110000Q3h0e0@Tfee32RfQ104080001804N00200000011011>P00P12004@210RH000060P02<00Q970P1e<@800<OR061@41O601e1064OV003f3a142620P30004002P00e3QQH01001Ph32P@P30q10P0P1008<0010200101@P30<082004008g000P80e0mt0P1440P0h7m0eP0m9000gt04230et?m1e?2<0@003?P0478000g17<0000@@00P04f1A0000K012008P1P460e70020H00e1401020@0400005000<408g000080P<Ph3q1<1000P<n1<11q3000RO004380q9P3qO2@PP01020006f008030n80000P000183000000N000000010040P10800@4PQ00H03200000e106P1008@2P4@000S0m017ThC04000mt3?01m02021N0103m1m103e14P010B020026S10e040e9002300<418<00@206s1e000000C0<<0000000<0200H041P1@80PS0<0301110PH08H4030?107O208120P@2>0080q0g0m0380810@0700<00>0<24@044100R@0CeH200N01L40@HP3B004<C8Q0@60RQ02L00000e1mA>00e40@070s1PQ1P7>P1000He000<0V0V309000012@40040288@0N0e34L0>0080?00>N0@400<P0001000P0Re0740g00L000P0780040>00Pfn14111400000@0P@L00P80R001q1eP0036P10006P10180<2070e0@0006081000H8>0080P;8@e70080>@0?80P3008010P0000000e164P300L0A0000000>08@00P0C030Q10700P@0P10000101@00m1@00804P001060A01B080028P0C00@20@>P000<>0000P1e0H600@0Be03020200810PT@2@00000001Q0@2q0R0900060m0@0000000S010P000P00040P80301900014800P800800>1P02e0@4020Ph7<6H2000P1P00000@PP1@P0<06P0S@P1e3240003000P304P40000010eT0B41>03040e000P<@004@0000000000002020RP0>001@0<L00H000@0P0@0T00eO<00eQ1Ls80000e3n70024e0Q3080L8mP101P0@6003>P0001120<0>P000000Pm1P000060<0000P49@000200<6004000H07000000H086e07N000004<0000m030Pt00<t11q880400PW1302400006400f40PA0000H<@0200000>140<04m0040090mS40000>44@6<1600H800>0P800P00@@4P0040481Q88P003q002@408<004m1024830mt30m0<800036021000000L040P400O000140P1217020V3H0006@08800N0<W4000P904H0s4300L470H4e1P11P4m34001400>031@0102<102f40@4000H00@@002Pq708@8800204040P12L6080<0P880HL0P132P3g0043863e1200B4e8002m860m0000P800m83P127RQe000P72P00142P12P1<0<0e1<0T3014R3SP7@20L0@LP@@60m<00g8@006@418@030N<000N0h980080Se32e0L0e00R360042018P10P0PI0100@000I000nWS90<P1@0200008C004<e10mQ<0@000PQ00P00PSqQ0eI28P0@00e181800P@0H0e00900<60qH00PW0q0<0000680P10@00P000<008200000<P04m1e10P040H000s0W108000060000AP80<mQ30ef3QA@000010200P1q60@@482TP<000<0H00PP1eP000820H0@if0007BP0@000HN00400PP10P4P800@2800008408@BP3000e0@0000020100040600@0249@80290P106fP30000@0P8P1<800P8H0eQ040e88200P1RPH60142H000Tf00<1000080O@@0e<@42Q1006PA@@00002R0H00P00P3009@P020em0001000?07@04@48@0@0010V030e030P@0@00@0<qf04P0@02010>80820443Pb9q0e02e703Tf008P0400@00P0088@0340024T3e000020e0@0061003400>P30P0@P0030Q1@03P84h<0@8P1T3020210020e10@00008P3T7gA0P1000r10003800400m3e14Q<08m100000000@00PQ@0000400P940701P00n0P00P1<00008007m0400@0@0@PC1P81400VH000408TA040PP020J00P00T0040PSh30P1P0P9A8006000640P3Q30P0@@e3TP00T180082ee10000080P140600040H008042L02@0H006@0@08q0@000>00914000f002L00Ph47AP0131N@20Q4070000SS720320@8g0002000>4007Q3000m0Q3VQ3@P3064@40e70210890P180<0Be7HH008@H4q00qQ<P0400P0t?OB64F<0<?0>e00g300m4201g?Qe0260O@00018L01007R;20021CLm100000020003C6<00m7200A6H0M06<B0009<mS8V1e1003<<2P>0H00<Pf0e@08A0V98P<00W0N20Lk04@B0@PQ3m1@0eO0000m1Q102070400QAH008PM00400003He00000ee300T3H4m0072200@410H8<908P4P0eS840m?@0B8430L000@82e0PQ00@0L68Pn120000084m600PP0h3P040@N0000P12S03420@0122@4e0P0404400020P04N@4P160PP4P<00010082e8001e01004720ge1<800e0P0400i104083eP071004H48me0A0000Q100010e10P00040@40@0P0A0V10200P0004@00001@04000002608D0<P180R18090001048<q100600@008?00T80<0000040800Q3800P1@e000008800T00P0P10108002PP<000040e0400iP9Q0e30000e300@@0000?Q0081800980@40P@000h3f8900410008>3@<600P08Pt@0480O@2080410e31300001He08404000001020e3P0020000010000000040PLHq11P4@0@me400P200e3eQP0e00H2P00@P0RfP00P1Rn302H08000<80@66T0A00s07>00O@PIH0000@01200001@P1>800KB000S000e400@210P00000001000000H0H012000P8Qm<000@PQ70g11P01020C0e036QQ10a10L0AT10@012<0604200@08T16401N@PAPSP00@0204g40@04@4H00H4P90g10>00000Q70e<8008702400P08e0Hm14060110m70202qQ4042300004840e1223160K00@0B010Pf18<0100281P0007<003@<P13P0HPL040OVH0P0<P0L@0O40A0P1190880407H02m909822408@R0P7T@044>e310P70400q1880P4000<<000e0006240SPe10P030Pn000001008241081m11V08m12P0m01008e4e001T08TfXL00@0P31@0000000H40nAP104P0680404903000He02003P000s1m100<000<008PP000H2000h900ThI04000000C00<4000ASm13>0@e16P1e3080008000BP8<07Pm300<T01200200H0H003P0020P161P00<004e10eP00420P10@H0020AH0@00000001@0e7000s?0@0VA0000100mO8004001C0100>P00A@03A20m000@00Hg1@<0<VfQ040s03704C@P00V0V3P00?0P00@H00000HP0100000006S0e@000<S12B22000001O0g<0@0T70<002400P102Pt80061T?74020OP02he12@0Pe@0<000tS1@@00<2P0016176163e01000620A8830P0P0<0000@0024082000238IP<00s01030R00@000A4mP1B0472220400003<40C00P54T760080m002nA70000em0@0008710000L20111040<0?3002000808240s00210800000006080400LP3e<0I01<00e3400P0H1P14e014P?041PT010H02@40300P80078P000e08P1@V1040me40044040140P@2222200P402600N040804T00T00000100P00Pe3P00420400@00eP1800PQq0Te0Q30R0e010@00m1P70310000<P30@0000>@m100e18P3@010408P01P0000P3g00003460P0e400408V188600T920T100s300P100Q0610410700@0He41H0e0PQ14S1030R1e030000H0P70<1104P0030g1040TC00@2mQHe70004600011000@830R71P4W0?146P000<0@69Hm7000320q700H230P104209<W410060R0se810ee0P102V10?106q1>4000H800080208m1002R00i00A0g00sf@m400000@0000001@86P38006V03R40000180h7eH003P0036q700@020000401e0W0380>1P0N00e00@90382s30300<H0L4e02I00008020@01000T00P1010R04630T8H4000@80@0P03@H0P3@044613400800300t40H00001042P?00C0000060P3P16@000000PO00@00060@HP9782@@L@0P0e77?@2004040e10P10Z00P9000V00446X0000000H0@0013PP10PP830<02000P10900t00@0000f0m00W03m8e81000n0036I0200200?L00020420T010H0gOXS000077>m3004300P32P302e0PA0H064000<e@43@800s00000RP000P0HP1P0e00P018004Q0000m08@000071201e1000030070600202S07P180400300010m0TO011000>?>e0P10W0PS70PC0@e1PS<@070PA0He0T1e810<YQ0002010000H0300010011L08<14P70T10@01025L230T0000800@t040P7<Rn800Q80000100020f00H8n1000<0<P000068P1400<0HP0eW?0000000@000100Q18I302060Pe010e090<28@01008ee1L0000600100P8H4306000B4022P000040TIHP30?02mf100<002000ff1020H0H41080<ee084080N00P13P000000q0111401102J040000h0P1@R1P800007004g0060000T0021B080<00<14P3020208P1HH@eLse70?00me3074000000KI2<00000400H0@e1P18080L80P03e30P00PmP110000300@0<e0e1tPe3@43P@00007e00e0040000018P1@040>0106H4106021@P3ePPSm706m90PPH00L0800>080@40P0000>00@00810202@g@8@@04f30H000H010e10e00080>P1t0BPm3000me000P?P300940000030001000000e0<P4@0?P700P1P00Se304H0@0010008@802200A000400020408000000mQ0140008063H001@03PP10ee00007007@2Pm00000A2203I0262080060068010200003m0008P0RQ@00e1hI000000I00007011@eA04020h00<01023H2Pe1000000Q0000000207e802@P3H2I0P3P00m030403HP00T0222L80@00440m006P80H00@000046@000P022W008S0S14P000Pf000f1W1>00340m30e00H010q52SP0200B002B0e9P31620?@006nWP14m0V7000@0308048000P0224400016e810020000H00@0000<q000q0000000I6P31<m100PS100@043400260@00P060P17883200084@007B0R10R1<00<L00P1<020gPW?00@0070800<000022200000@2P8300t1N@080e0011P>8P0080000000>4P3e0m1e821QH0@0034002<00R0PQ7040288200000H00T63001042<008mP3P180H0P07Ie0200H@801H2000<0710000@0P834440qH28@P30e1PO800<1e10000@0410R00AP1200e0000Q0P070A0T0f43H000HH400V00@0eT4100108420g11n32@H000P96f0<600@0@00P?00180220000m40020800e10@e00HJ00sH0P<3P30L<000008700P03020f3@20Q00100P@00f07H000ee80Q424g003411030A<00001m1<8q03q1A<P0N>4mA0efH2L00Q800RQ1P3m7006H@002200e?0e@000e3042T308H@0P00H<e0006408e9ef82f830<090PA8?04Q1RfP71806B002038<300L020020@88e0I80C800P?0P10PeH0H0@0H2021042>400HP@002401830B0000eM20243000e0P000@P000400@RfSQH0f910B0000@8?0R334P01080<2P820208400H0000L0@0<P9e1PI8800L80000P0010@002021000803200@0000<6824<0080PI08109000PP00@00P10P40e00S7QT0010000@040060210000P0<00PP1200@A040eP@0<m0H000100P1<HL009802<00004PP00e10e00@06400P0P0804@Pq<00P0014f1000200008@00P90fO00101?1402@00001P<00281Q000001<010032008h00S3mm1780<00031H030mP100e04H00049R100eA@g3@040000420T00401e<0P0H06>S30@@0000P00004@0@g002@000<0<e004200704101180N023<000824020>00308fC6<P0060728000O03>6P14000@6QS110HgeP3P88010H48000000008000f<0>VOV0m0P900000e0e0@028D800400HP000400301020040H0H800@6808740001400BN0<01001<2100>N00s9P3380004200e<0>f0401m02108@080400048P0PQ<080N<0020100020e006@0080@8021PI412000P3P10>0000@001400<900?8400L002240@06<00e13487N00ee43RM00300000P1?e88>2H02100P0m1N67HH8004P8000<0044020020@e02L0P080P0<040t?0000@m7RS@2PQ;Pf00064PL002me4P3010T100P0088PP02086mP1P082440m180080036@@8H40P1R100PQ9T?2@H0@0<@000g<222L0<017@0010m400<00000008304004TCmhn30G203gA0<0@O000ee781008T18ePA00<0P04P800Q@01@2004P12@802090H08e<300220001@0303@B@0?0002BNP30@<00Q4B80R0P34080010000000P104031Q@02H@06Ph0800>0040H40e10062Ls100006H0@00000001P3@08030e@00RA0B08e00007T0002P12000H00O000020P10P<00Q40@0p500408P@q00103040?080200@00@e@60R084080080@0Ce0006007406800H00000<29R10300e174eP0PhC000ee00e08P0102074003e00s410000V10Q400S<0P83<8010H0@810J06P000200600H04emP30T80@s1<L01@0?800160268000<040PQ80PtL6H0030314qP003Q00000m1mm3eSA600620C0>032L838000L0@V00018049644000m0@000D@20000300H0H006Pf020000Sq0tqA4R040e02004604008P0P70000AH0000Hm3@0409880PP91084h93eT1004?00t1<<20<80000e40@q1400000L004@e080020H0<00100300eI0004P10000043e0TIB80000>0H00T072000Q03900000H020@P13203008@207m0048R1600100R30Pt1@<60>@002TC00RH680@081@@00P000H020mA00q3@4200PT001<P08000@03P0000@008060000007008e074P00m30L030m31R70000H000IT004843400300410Pt11080>0000PC0P3Hq@e08@P1mA8P000@04RH200m3042P0P08e0n00000H001P0800@00L<240e0006PP@m0?001@P10APP1h32eC000@m00V14108@8T0060f0400Rh00006>P00@0S0@0@42q0@@P7Pq<000920qPO4P0P300W@m18@e0A081H0@40P71400P0m<00m30R00<0R@q10008001S0P010600Q900Ce0043800@P18114P136000R@@V15Nq181<0300004H@RmPI2m8003N00L0W0P06010I206H0q1A002H020LP700000g0>0Pm344Q0m04H8?000@002SPq0004040>P0@P1042@8100202@000@00<0P@0028sm3P7<001040e@00P100H0T<7>00L011R8>0n3AP0<006Wf000H0004<100@20q1000e3P0@0f0<00m004@70>Q0p30@0@@080P046030000P0408@40000e<P0H00e0s8003H00300P000@000020e<m?20qP1970O000g00L0044h38060020>1@8e7<01000@603@02PH640P10000?08Q0<e8P16@0108<020P0@@0000030800eH2080@00s9000080200000Pe40003<0H04P0s00e?0s000R40N8000m31m70020s3<8eh00000P@<07A4>ee742P30003=0f10H800140e@0eH003000@@0804R0e<0R@4P00R72qI08P30006000@0P00T00L0@00000000;0g100P8@<0098e30m10Q10q700PS00R@0004<3P40Pe3020700001P3PeA00004000011040P43e00800P0P160f<000000e178eP0000N880000H010@He001002e82>0001PIP80PLNe12nQ<Q0000P107104I000203010101030?32800@0@PS0202024000P060P0@800000000000>00P0000028HmP1000q980000L010PH0160040P10B0010P10A080qt1VtQ02e000632<0PPI01@2068P0>00300n1200<@P@0Q9W3H068@L0m000P1000m000000000<0qn9P0404e1m030PWmL08RP0<00HPA00<0040034R3<te010hS<0eO04t710P81080802Pn1<1A22i1084@000ee1001qQ07801V7e0TeI0P1920PP100e0@000P0008PLF>20000e0004@4q08000P1H00@0g0eL0e<010403q7A82nA2H0QD00g<1000@00e00<2V102V6QT10060008PP30000Q?600266e10me0H0630PP101e00800g868@TH00000P0mH248@<000P300A@@0000008PP@320600<0@02>10P37P02001021000e10060104TT03100?T00PPQ702003L0080>0030O@0L86200mC01004e18284e0se000P0e42m9<0He1006PP014000400000016206004PP064R0032PA400Ie00020@20200RP080030238>004PQ?020P3H0000@P0P5B@0806@00Q@0R000P0<280P14e00i01@8240>1HP7q1B0001008@0f03@0<080008@4PPP7060072mP000000P46@0000000IH0802271060<413C02m02H000000H01Re006P0000P0D@01P0>208010q0ee032H14@40@0903P0043008e1<AP00@00S@00P4A@0>040e4Qe000300eT0430000e10Oe1@@46>0@608>42PP7004@420608H014S008000L000H006P0@00N0@0>0eQP32H04P4@@000R4?00V1X0R188P020000@030Q3H0LP00P0QP1P104ge00460060P0070d104@4880002060H20@40L284@mI00<68000000e10120002P0PAHe120q1002I0068P0>240?H8000@0V0@009300@8P011f7mP0T34P0CPC0008m100240B6190070@060P4880P128K80P0e10@0908eO06<6<P40000P10630000P04180320<380T<2038009?80L0001P00P0e1032H0e00PQhC9001N2000Oed908@00803002<k0H07P@0002?08002V9CH0P0@0000@00PI07<00000110R3H<00200000380HP10200q00238480L@2P0001P1020R111Pe0P1000T30001L40<Ps0?e80000H@0002480@0<n@<00060@H00o02e001@0000e100e06<0100Pe0002L00@4000PP000eP10030q109R<<H@m370O00200800P0214PC00P00432>Pm@00@PL26P904008@@404?0010008m30060eH30g0>@000H0434H0000@2900P80P0200@03200T0000000f00P10T000R94ePn?>0>00000000Q@2000?4e0000V9<0H0800PL@4P704@@0m000PP4000122e0@8>0PI27P820000I0020004040PA0001001N0000200108@80040e00P1040@0T00P04NB02000100002A080026P1P41sAm@@00006O08e7@0000H0000W310622200746000680L040P3A002018<0N6PO3H01001N0000200008mqLq34e0Q0hP?0e0000010HPP0@B80T0200e08042606>8043eHPe7P00>P0@630800001002320412630600010OP1P1<P@e@81T010@8s40H80@0000040B0@0g10@HsH80sC0002m<0Ph183000@P10e30<00P04m3<80P90m?ne02PI4t4PQ10P3H44gI0208Bm024P1X01000200031R0PP18X008ef000008q80eH0H4P10PT0P40@HN41HqH00e<0@04e00Pt1P700000000680000H8m7HBPe12etf004PA0L8Q12021H<0>e4S8HRP30H018000200e40N20001004V0@mh10@01@T91T36e80f3010000B0T11<4e@XP80@00000P9S0340906a000@0P?@0106<3mW10Pn0000s30He13@070Lq0<P7Pe07010m008020>00s91N00091@00BH@0>00<P3007@P34P8000920300e001S<60L>0H2000400m1210F4400X100P141P00008087104f0009g00000404g0L<9004P1100000006H00000mA00P00n1<010PN040800148100S<P000PH60H0<13000A60L00030@44L0m02106H08200000P80P00008@02224S0@0t30m080800R1L4>000g30000q0004H090a0eA0001He@<8640@008P0014?0000001000P10P0<26000P3@>P80R1X06ON10?006eIN4000020e02040P8P0040040@0s0060A0H88T0H6>6006300P8B000440N0I8eP000200@000L2000008@084004P0032000040A006I8003R?0902f09QtO08188H0400H8m034P940e30001P00000H4s0060gT8:Le0m7?V000000013000462P000T00PON04P011WS70@00<H080030e12RP100040@0068e08T1O8eP1B0>Pt722000@0040q0>008PC40000000090000@H08000073@qP0s70e7000460260f001H01420001940103210V70H0Li@008P00eC22000@<0eH4040e18P1B0g0000Heq112240g0<04m0<000O2<2000110860400P@080020620m00q40P3000><0N@Pe0P1@02040e80000007008m74e0mP1P18PP0PS33000@00m@@040m3H0020?100<e1P1040<0B0108f18>B0H4<00@e31@H604000e088404260e00T0P007<41H0T1P0AP3P0200P090@84P0?02<e37P00000900P3P300>01e00mP000083I0eP0?6H03270C20480200001204L8e<@00ee100q?P<028ePHP00826001461m008701e04001RP7P10@0T002RA8R0L020007010000P30PAD200LP3204I0S0030Pq4@P7><100660301>80W000120g4a809000gP5B0H80Q040P0<00002020<2<1e@0011P0@0H0OP090200P482@T38V0004020512<000038P1000H@PP000N031P0@Pm?0P7Nm100<0eT06<?1Q0@0020P01L08640?10R00000800P88000040>H@001P@H001340P10000000020686ST10t2000P?083004041100100Pe0P0003B001000Pn9003ef0BH@0P070<q100PC020PP0m080H004000R0H000010848860240Q00000<02060002004@g100000@84710q0000P?0e00004L21042@00PPP0104000@0060>A0800100?0000m0H83000I200QP0n0803700000P30400P1P<0@0?06400022010070<400<@044q0000P0g10030m0000021002PP<040000O010008Q@8P30000W0820000000808800308gH00A000008g000201800000460000000R3602;00043<00361H2P78BP80P88@010T10P3mPQ@@000T1074PH000004O0A0@0800e@0000<R00V00@00800H@L00204P100240H000P000000@6001000010000@03640222006L0034200088Vee01A>@m3000003m7QH004P012>2e10000B0s000@0>40@@0200H000s30He00P103N60000000046Pm4@0T1400300400080000PQP04130<004020HH00S40000086e@0?04PP<P8P1078?1IP002010L0H20062e0810000<2H@e0T33@000VS10@00010846P80900200401>22P34413PW0@28>06004W100e108P<<040e101Un0IeS0H<H0<@0000028Pf4N8<0N03k1410@0H800V8mT003004<200e140?00034R16HH0800@44e12980R08801P3<000020121H61N<60044710P1010LN040@0200f0sP1HH000HP0010001080H800404020I0P0P00@600q00>0008R00e0000@H06<T17000m0e1>0P3P00TQPR10B00m000060200801LH0P08821003s70PI003H0200g1010PH060QQ000<0@000004000@00012001R14@6000P0L04P001<480008q00>P1V020s1P1<0P0004m010100SP@000P900408000P0P4e802@0Oc?00A0P4H00h0P3000000003A00L>01010400000000800080004@001181010000046020@8P0030AP120V3P@82HP08280@40e0@P002001@0<0H0000018P000g0K>t1410<0e00?7000@0000007100T30101300000e801@H000200@e03308201Rn10e40070P00W100PP30100em0<0P1H000H40H0001P9@00@0@0e0@0070P11@P?1C8?3m0000eQ18490000R0400>1000000e0000BP0SH61e0H00L40PP1000L0R10e1PP0P962000<7e80010200@e0@001000@@46A000<0001e000000P0070010@2<0Be10H00028Q008702107000008600030P00304006n8291q20P0O@PO000m1000Hf4P10H010P38Rm=00@000P@P1PA000@0m04eC8H000020P00000<P8P3@02HC282<P10H0T408403Q707?P109880<>1000009e?800061@4000n1016Hg@0mKH2006HP4081q00@0200068<B000P3P34A00820H00P?e1000P00014<Ne@<080X000T10N0P00m0mO0H00>70R79008s892Hq38@0<8>0Ne0N03208061Q3?00H6P0PA00002030@e1P10P0000@>0@q08PQ7038B41m400000>e100080@0340m0040<08100e10e300P@00>0P048300000@@09@L0<00B0H8L4<S1m0300000023000@4P100P0200000Q00030SA00@0I00mt400I0282420e03020Ne02H8<00040010060L0<01000Q10000@m0000PT120000P000B200000Re004h4PeP0610000@>104004e30001L@00PPS70460Rt0@q0040eP700A04@0060@R?6019P840@<0A2<0m30000<Tm00T04P100P4He0020Q1B40>080000B0000H04g100P1PP00>00000Hm1QHB040024000PH00e300800Ph3mHH002P0?00e0H000s0@026PQ10102@F00L>0e@P00082Q0601<0600e882000201D00nH0902030gA0m1HP000P10100N2020@000@P30600h70q028m=e004100@0PtA4H0PS1?00P1e0e000e@000S300070P10HL20PP80H?480?9380000m90<000001P009Q0h07000>20e1PPf00P1C601010006800@P100ePP30P@4008P0P020H000?S40@0V3000P3080@0000P1040000900QA8L000Q0000080hAL00002fO000S00<QP00>00P09000<00004000000NN86000P0<800BP10802000PC000NP1P069PPP0?26000q3007e70T3S180022000022e022P8H08000000100RCH40W@0h700P30003P08I6000@2@0H0000800H400sC0800100H@m030R780<000P30mPC0<P1s12PWf?20020q308sP?04t79H004<4P00>2@H200008H008002A00R1m87aQ0P504R70802P0PA8000P7C0@200P@0P04HPW0004800900P0704280000HqV0e@20002L0>P3f<00000L0m00010?@dfH020<0P@0B04@400424m10>0630@8608e10Q0P100T90006P00S@02216q004@0P00P30H4700308B00630080008P306e800P140000N0L010H0020000020<08<000qH?080010PP0@0e004041@00720H44800P11000000100<6P4022040H0P00800010042H8?10<08P00620P00000P70030<4018e004?30002e0<64010000>00m0<8mt3080830TS03PS0P0P00@0V74@@84<08e310284201e0L6e<1200m1g0010@0e4040870@q10H0L000>20P0<00@000000<<00@@0046H000Li004H000V0N<03@P<0@R30<P434mPP1RT100H8k>4V4mP0m844@P70630<<g221aqP7h600820@01000010<48200m3010H041e3000B@00000e000000000L<20P00mU444H0@<0PO00I0P36@07080060PP110H>90045>8n0n0Q0e48@0<B6768010600H206<00840801000008P8>200@?0100T03P308200e00080000100000HP12810HQ90<B00e1010P10P00N0L08012006R00H0gP04900e0g1@0e9He0m0<7708e04L0H<04P<@208903QQ000@0147P320H00040301PH400e0P40000R1000060010700L01P000PP3<30000200O4@000C00244P8e00P0P000e1010@g11f0e0877080S480001<2H03@6A00h1900001<IP@40n4000<3000m0@2P1Q03q00N@42PPm100P10060000Pe00L>40000<00A<0002NP0t048AP00P10100P4021e112B0P01621@0V?22000T3A02m7RfPq040CPP1P1804Pf<00082002020hQ0e13><0Hm8200e7@0000010000Pe00H80@H000<8PL0000806s070P10007030030000P004g4P11<2020fO0010@023@2e0RQf8m00C06C02808Pf02OhA0P120<8R@Tn14?H0000010e400000<010001Q0gm@00H000>00s0000004@P4@000008e70070000090<40P110000PQ804B0@000e1P0RSQ1080108P00@280136?0@@P367H320T1R8704000P10m8000<00010@001@48112L007<2041P10200P4890P000eP9H4?13200?0?4R10700<00P003P02e00PAP10t000001P0000@000170900e01fOH4000120600001P10R06>01D20e00000e0<022841<8>04@421300Q3m0400@0P0AP0<000PP8P40310630N0000420@6m1061@00R0046@0P2000P0f12?0000000PCH0000000>002a4006016070<41010000mn@B2614400604@<00100V08024PP0T000080060e00010204gQ700400V30>018010P02100?B0P4V4001R30N60P1060PPq0010000>@P3T00H0417080843?0000@4qSn4s36000408P0000>0P00>3801140000@00m3P0204000<g3400<00qI0N000090080188OL000m71010?0qO201V<H0P90@28010@BP309qA0>14000142N21Pee40RP0sC400R40e006A060P00060366080@0e09e2PA4B0000Pt00P00400A0>0200400@0RI848200@0e0008Q8qL0200@280000P12e1R0703HR0420c186428?7Wef?0P01hS000P42P109e00200200ANN60L2P0P0e000B<407m00t0001PQP02@8N60001@@16tH4820010@00me708000000460@P007<P1P02P3HP0060038>0P0<>hQP44P8?3700000400000f130870000H80H04700P200@0002006p1e02Q1024@@q7000t<H2601002206@@000A2@00P0024<00PH2084@0PH00Qe000B20084Pe1H022P000Pt720@000400000e370T7@P000e0e00?20P4@0P000222426046>0008H0H<00P??00006402288mm00000m0063622LP3TC00@420mA08PQ1003700<06I>Q140m0301LN0P@00020e<0002700700000P@P11I00@0P10010R134240028@20ee0H800q?020003P02480He303P0eQ182002Th;@R40e000020>0100Q0V<PqQ<L<0340q0601@q00001028hmeP1P400020000SA4110@0@0302010TPT7H40000040PP4e000mA002200PI14@2@0<0@0tP3<0V00P1V10410T80000P9<000@06Ven?0P0000000<0PPT110@6@0AOPP03089000e100000000@4P000060040m3@400010000PH00P0m1203600PA04P8R0H000q0<m00000IV0P8000e@600018600eP<41@<001004000@00040100<N00@001328600P0007000000@000040<0021m0B881e900@0e170P0m1002>00mA240@P0H022088e10000F00PA000P@000208806ePm800840Q707428P040<02008T@000863>H20304008@00>00e01L0m080@R3e0L80Ogn7P7@P0B0000?0@0B60P078TP01H08008@2Ae0PPp0P0@030400eLs@0e4<H2I000@HeO2064100080L@T?000Q<712>V3@0010>08@P10400P0@q0Pe10040@eHL0VTAOA60Q0000H0N0@0S7000<f7010@0@000022m00Sh@0A00L0404@HeQ0068H<00040e8H008303f0@Be08O4@0VP9P300300010201PP7000000@m90A@q000<0@@0>bCHB<0B10@0m00?80V80000P7000@0e0P@0048000Qh000000400NH018080mH000CPe0000e30620@qQ08?00080@P40240P01820204>00<0H0P8901@q00H40@00:H0@Pm100B80e60600s00000000S0m0P10m0081e100n000e1002P?@02e100f10N026f1006e504<8QH20t300C000000W0040P800404<603100V1@0000I0m00H00200SPm40Bm08B4001T?101010P12Rf33A0f10q3s300010PI0P040<P06P100e10>0T7R10043H>00m3008L2040@@008PW90000000008q3P1600e0e80T0N0A2@P00000618807P10H80010<2PB03@0000h3280Q30RO3S200P04>00P0000380P@0e1620<6000002H>60q10@0HT4m0eP81@00780000200e@0200000P0eA0H2L40PP032000>70@m101000PP008VQ401<000011000f0023360P0000400P00P4Le100Pe166080100q100<H0e11P0Pq0e9QSA0e007401N4>80PP100q002P1PCmI0@40P0006041g10@q1>1000eP008704<00P10000100p0H020@0TY10040000Pe0@210000R?800028f4304<00S32P10t00P3R1P00@0<00qCL@001300e120020Sm00e<400@0>060006L00000C@Bm1e7?07400000200060q1q020080A407601011e102060>0iH000@600640480eS30060V0007T0e0mO08@00R@B000PT122000T00002Q0480Pe?060007@000@402?P0P16004060003200?0m3800Q1400806700260T100030<0P@0080100000080m06018040043q000mQ0if80404@00P1330020q3@40PP0000PtO0>@0860080H40060000600010PP80P80B@H2800000e080270e3404300P1eLP0000@000000Q000I0000@001080m1600004P00000e1081?6000044P000000010nd0rP00>0@P8P48400H@NT>40600000PQ10q<0@e@000P16QS10@6<088C2P10gP3047C00000<P90A0P00@eP80P0PPP0@0008P3H002000<0?2P001000190002800e71mPA0NLB0100<6Pem0LeH408@0000PP14e<000P0807340P000020eeI4030011002q0L048e07<I0T100080mQ00100e00PmPS0<03<00N0H0P0e3103160B00B00e90m0C0QH66300<>0000PP@20@eP44H0P1L0N0H100809080007P000ef@L22302A0128080<4R84800e104000e700201e0100030@P0000T8e0P0000>044@000200Q10<0l00@0050003000@0010000P1<<000N0T1B3<4He@0H08018700@00H2061sh0068L8Pt?0e0000P18800>P30BVn0m83000600@P14800P<PP00@>060S00068001000P7000008013H00001e0000010<00010T30KaUmP0080028000H000010034W9040mH03T00800P0P@0018P3Tnqe0H80TL0L0P0010e11ReP030H0000TH00N00<0200Pq000008406P100060@0LP0e0000H00090@8tnQ04>000sC00K0e0100P4061P<0eQ0305eH0007002010m06fHe1000X400Pm7000eA6RQT02N@06P7P000041H03S0PH4221<480q31030L000t30e308120h000f8ttS006000g0P000Bm320P8080s1@@607041@00>6000030@0?P9e70000000@00000P1400800m@04R30104080083H0P10L244001e73P30q00097@0000000qA24P0m840021@PP00@01H0s0031000V1:H000040@00?<004Pt<@0OP90320B0000PP004@P100e000PL0<00210H20P0e200P10L480032P3>630eH800m@0P00eP1m37<P0e0H0P1>0P000@00m0s007330043N000200BP0034000Tts3030000004@00C000P3QQ300P@P00n0B00B0012@02@000P10V0H0V1600H406P00H2P8<PP<011e36e01B08<P1800801000108106T?2042q04LP900Q002200050L2020000000040?000820R<0@PmQ000020000024q00P40280460H46f1101806R100738240H202P24080N49H0B0001016@000020>48T004804e1040P100208080H00008020@20400080040P00Pe1180000P400220880Q?0000070006e120000<R0006<@00@@60<004400002e3@0<00<02@002000<60P8000P7P10q@001@40@0@0e400Pm1q<eT370000404P0000P10800T020120008004<00200P1004e0800?ee300040PP1H0<0<006H00020e?00g40000H00904P4000P10000600L00@0P@00006P01PPe306m06>0030400eHe0000H8@eOH0120802B0B8H00000P100<P880P7P33000P1003e?000000e00124080@P30000mL0@0H060P0007080Ie000@@0QQ0<20<P13000200P1480P8P0002mP9000e7@@6402404@6R0L08e0024P120<P88He707R40003B00e<0P0A00ePP1164@HT030000077B8@4a16@8072m1PP018f00340820T0100040200P0A0@0W310000A000P30@040P0001<P3L000m1030A604080mP<032>0002e80P@0R0R00=801P100@0036P06414>1@4P30000>1e30002eS0P?008R0001P3040022T033@064N00081610020P08Pf1L03He3q00081020C4000800P800600400001P1e49T0enL000084P0H28307T10800<210608<fP7311>P100n0e?R1001m7100407400210<H8803q18P004P001600002@P3qCe002248V4004800P10040@?g00P417m81e?P10<000H000000388400@230200128000?026?011007e16100PIq304<P1014200L8108SW1@@004010B0000020PStCP030Sm02802002@00008040P080001003PCP00<000000@00270P<08ht4002100@0088000<0N4006P00100g08N@860000B700@000s063e00P020000P00@000RWOT0007Q0080T000P30e1@<00018@00P00>PQ0000P02808B0@4?00O00B>0003A2P0P08@P1f81e<0A<P00024P08@0@04000068P0022N040P1P00T0<0@P14P010T7t<0@0?61g80000@0e1R0P1612P0003gSA>eQ1100h1P?08S4s4P10OH02<8H0Q0<P10010R1C00P812840000008I00e100<816P1007>>0<0P1@0004L00P106100m<S<Pf<O61HN008000m3W003@LL00007P43403R100mfT7002>s7020meH68?H000qP02420P1200P9@>H<4P0102qe10010086R700<8?s?0t0P100B00P060007O0@mm3HV3th3A0<10L000mS@08L@Xm0H06008?00100000e17400Hq?0Pe@R4014000@HP008P0T10080026e700110<LP801008@04718<00066V04200S000e<0002n0LmI080?4SS@0<B0H80@gS00<0@083e@000P?0010000000108000<0400T00@000C@H00400042@e800400100010LN0013004e1<30m0@004>018L002060P40100ANNP1PH040Q7PL<L0mH4@01P000e0000t0P10330000100100P840000219P9@00000PP00g3@000ge800q080000ee8t00P@000220B@012H08300@T0000900001002PA03PA20fP70B0q0O@<P00T300102T34eP3013R0@02P30L0P108000R310HPS01000100230aC0PP12880A2P00088T74e00P04P0L0000008200@00>00A07030204008063T0RP10P0P9IP36904000101<P1P1?T10P0082PO0tU020H02V3303L07001001004208m4P067080R300000@03T010eSL00m0@20000208e0@q000480S8?00000000002I000<0?100400000=1218e200@400P00800?0IC000P3007001e070011P004L0PC0Bm0<3@8@T700100e930166e7L00m0q30202P0001@T0100@46f9Q0000040196BmH0H0<290000@H0n00@0000@P000e43<0020A204@0gL@0001P0>402sP010P@0R0000e381Aq3m@2P0Pt7970Lm3e00m4@20044P36100600P1@02g1012P0PO00NN2e00em0<90006msPn0@Bq000CP10107700@02@40>03e@H002R006m04>1170010P1P000V022H2Tn0P10f3@20HP303L<30030m<618@00060P7@00L28e7mtAs02mS7e100f1002004P1P1007m322S000202408P02P@8126006063@044e@0606600200A01L0T00404416400P3@00A070VP40P020eT90eP000<P13040H400000@T09131s000g000001801010000920V00801P02H007PP90840040>70000RI00@082440010CH000000080H00006H44B0902100P000P01e0P04080120800800000P0<1040e020V0000e7002204002000000800P13H006P0@0141080>2000040T0g0020<0000PP100A000@H@00008I0001120312I800R13000P3800140900e1804000q00@0P106R90@0140040070000401P0>2m2020006P1e10020014081VP4068q080180000P0000@B00@0P0@T00C0100000012I0P@4000001000P1@00>0P1000Q10e08P001P?0AP0m7080<0073000800002090000@R<e30040400200806L607<P00P300840H00P00q@0H40304002002000@0eWf0PA<000g11003P0080LT000000BPQQA40891O0080L>04@H000940e@004020<0000POP8270<60000000P7L<310060@200804L00004@KR1002P400P00000800e4P<P100@0e0P404g<080800@0P040@V1PL0em3H0P<00P16PA2PP100e00780P0@10030800420@4S400<010?@m?010m40@000P<000308000000001000Hm0s0804L0PeP100e100P<e0t3e10801P121<00L0P@4R06@0hH0P0364210P30PT4868001P300400<A42000P90O8000q1eIe00@20q8T0PIm0@2000000@040P100@47@022L<800m3000300Pm00s3006007S0<qm10<0004400@0P0?@0706<00H00070@6@00LP0000010200@0P010g8@24H00A000208qn701@e1@403082<0003P1300060@2CT9400H22e060P4Q10V70000P03PL8Q11700000H0e001V00200L@0L080000203?me0000000<0ee10030P8s38@0000P100mqt180A04e4P408@>000220?0026PH010A600@40g000A00000020P4eP3P8000470000003t18@01HP00s10e08400000cCm802N0000LPh0P0663P8s78080004Q1<ee?e00@08s400000<64040070@R31Ie100m00000P00eC080000000500248@0808010e00903000H0T@0TW8048?00@00s0m0@4V3@00m@60P06630Hq104A00P82P8g00P30@00t84041040H000P700200@e300e10P00010o40200000e00004000P8008e1mPP@0P08@P0090031000?@60@0h0@00H440000I0NP00?7HeTP0eC0e0H0<@>00000@02>P7090000@0900700000Pq180R30P03100I00202L00L0062i001T900HR3Qf000H0@P200>@01608070100TP0001e<<0000610010h?0P700R?0P3me0@0000P0000207PA@00P@0A8172He@@09@L2408A0?300000403g1840e10P320e1<H07>2q00L@01P010Lm8060000000<8P0000@2>4001600216QC600800>D0qef1H00@00P00P380P30H0010C<g3N8e3P10080800B00>040H08e021R04P10Pe70P3>00H46e10m0000460qm@231@0002e0000108008H003220114PS<00VP08L0e0S0e00@4600<P7s0e?0f1810s<sSh18701@080@00NL0q0<00H0H04001803m0PO0P7648e4B024P0P0>6<0qf06S120P0L23000fP100@000>26010<eT8024Q10s<0020e10e08<1@NBe00>0e4Q17m1e32100010000004m0PP1400@000L00Q187m00BPQ77<AP0R0<000TPA4<0eS00R00001H46020h0T1013P180<030Hqe1@38Q30q30001e100R@02000P0140202f7A00200@PP3600004@e10130000010@P1308<P000PT50m100VnH010801<4PPW102@0Q;0006eQ0e0800?0e70P80T0eq00P08f02L00e00n10200020044000000>3?@00000011>L040000030200040000246200e34000000P3006fP710000808R9e06Pm31020<0fHPQ8P0Hm3>1P@0000P1000<P0PA80mA0t0020101P0<0000H@242VH03440000<400200402000818000040<0P00684309002410<g0110000H08018A00e2000000g0000P0ef4<e00408000018O01@004m1qh00600210L<70000<0046H0304000042P000080>a0000@4401404T@01<@P30f011000HP0030000m38000004040P000@2140A00038@P000?8060Pfqq00004<01e11mt00R@0e98P0002P0@0003084P1H000000000H00800P01@04P7400><0P00g14P100HPA823022e3800C00009@P10023>00S0040@P0400800?00P?H0014<m02P12mnf02q008@002020e@000T306e10000804040L@0m02000020P80P@L80P02R3800200eC8VP13103L08@00PT0qP@0036>0@67480gP1709006O010<@0016qnH0000P1e84V068H2082188HP?W0324H@40@0@20040LH00PS700068m@8P34A0e01038040L0LHL601310Rn0q040P30@P0042N8Pe040@@L01<8O000H800@@003<mTe000002@P040002L0@609000T7840890<2@0P108000f30P1?000600P@074P3P10068e00L0@0<203620V0S00000200PPP?TW@0e0P1CT00e80V0B0@802Pm4S7000P00e060@010@000m0e<0000001L00800>0R0P100000P70@014017020@861P37700><P00H400020602WS0408000000PP3N0000QA00h400mQ021mT0840Pe7P7008000e9<eX4080000m0eH0220001L000008P36020J0V7070000LPe80108021f09000H404P@028PS300T701808000PA0gQ1T102P3f00R14mP0022P70000mP10<0084800sLe0N00T00038eAPO4P703s0@000@e08004H8Lg010000O0P0000<002RPA000@00<0P0L006?084002@0@06@010q1g40030;P0H27b00000003000Hm000H0048e10<q30L03q10008P3P90030P@2R1010e0e0@4A@H001007<g000000030240000PP0PL0T000B0n?06002P0@00P420H2q8e000A01@64600e1P020000@01008010@0008T70<42P10000P4m1002B000T3V3808P@000@e00B0008P00901@P300L<0B0P700P0PA04201402@04P00R01?4000q@e000R03PQ0>0e01P100001202P0001004@B04O0<@00h?10008P1010P1Q@030?8000@8020PC040800P12T32H00T0HT0114@0810PA0VT4000008me84W1798P004@@0104<1mQPOP31eP30PS00>0609@R0640L008t0@P40t<B<P0020m1001ff0203@200P02h12YH04@000020I0f80s104000OP0010P@Pee?@80P04men<01t100380LH0NL8P100Qq014gPQ00R00L0<0@048>7080Pmn100?8g00@062<0m1300RS1403P310P320020?80P002@P000h10m00000060100000VP1mPq0004PmqA00H@B02H0e8082000400P900V8Q10000e0L0B00920080@m@0000<P1000L040P1S0840104603q00640000680001400300000@0000006204000H6Q700m04081mPP0@@H00004R8H80000e000A0040P0000010<04@81000<280000204P7000006208P38<0216611m10>@4P040800P1RP020P000@0P080060P1010e7fh00Q040m0T0P300H0040007H04@00300000<0@P0200>30<04em00007282001114R3m9700740H02Hm1s36411H006061040808e001160P4<00N0000000090I0@>03186Aa7m0408710m@020002e08P0P000000>0PP0001000B00eQ0020640000PQ<822H08700H0044eehh30832H00006084@0004100270P4030O0mA00000tQ90@P06P06?P=0060002H0@04N4A400H00000m48010ee00S1004002H01400<80P1>PhH820000O00@00q0e0tS7P960e000200e0e320400<670650R1C2Le10PS0g110P0062000@9006@00Pe300eh8A480e430P4<08Q10e000Ph000001000008L08Q00PSnH46001N@BP<081f0g77PO?PP3P0000g1060100@86108600232@0LTCR90820P10430P0@004600ef8300PQA2@@PP0Q448800P300000P31<0Bq130P1e04@8N000TWe<7002N0s0L08>S1R10mtI06O08084PC600R00fA80000@040000H400748>0m3P80BR1@e3I4<0H202?0P1Q700m71Q841@00P3@0020H62e1VL0>00200003Lm00e0Pr00@L>4<3P@H>V7S10eSm8<I0H01m0L600001PCPA00700<006004P0708<6P8091F0?Q@004820400S0H006P0P341060e0080P0<02H0>024@0800010030@<1@P0Q00PHe74<400e?8eW00P380L00@0000880L@01060<00<10<0@2@080741L060002P00t71004@6140P01@400m1030?060e00>00080T800?00P000PP3PP70Q02BPQP90m0P70@000P00PS00P0H0>0000@4m8PPH@01840800H2000000200802H060002010s5004403680Q0N041P0000090012H<@0001P8<00<200120017000PS00000030s14?1Q000P00P010em@0>000010W007@06@0060P38>020Pe0W04e000P4@<<V004q90484004H001>10CP0P0e000000PH080<2P9H000340240010000T71P000030<18g77100T00m0e1@H00@PP08<P3004@04@0020e00>26@P10602@80000HeH6903L000e78B0t001<20?@0Q1Pf0B0@000PL0L40s10706800810C0000@>0P@e0P1080@00?00000098P0@40400108HP1PP8e0TL0100P04>4qm1000800@010PAPQ3C00H000@40H01P00401720730PP10P0004<0T<0V30h10041mQ1VP0282<00Q@0CP0@0e40W@0000T?H0Hs0000200<PP1000@028e10000<80q890P0600004@P1033004eP04400f00P00400610968000003000<0220141R30A8060C4P440R0202@4O00000<00mPP@2<7N0041104600>0010<0002800R00eO@8e9N0q02PT008HP10?100<Pe8R030e30H0008B60m14m180062@B086200100P1PeI040e80P@0234@6PqmH0600000eQ07s?6O844>3@>00@6010eL000100@R00PW000O>0002em1PIHP3@PQ0000e02001@>0@P0068?@m14e01e00000000400@80PfPe<000P01QPHP10PI0Pef00060q0eP070N8C0>?6<PI0@S0h7gP8P0000H8680P4P04><P104PfW00H0700f9<00n00000CH0P8@000VAe3>P01000020000H08000ehQP0402R17fPt010P100P320A0?qe@00<0qQ30fq18T@0PW030>P0P4000080mn00L0L<LP3@8T3m10H0700A6H00Q4040Pr@048@4012te<4R13006P3200>@0H0@0fnn1160R044Q0C020q3000600g040800PH0L270PP01e0001@60<00P70000004t1000@0>PL29<7@000R4@81000028P000nA40m@HP00sO04@<00e14Q0000B0@0mQSft?0463000P1248@<3308802s108000810N<7N01P5Q0421040L81316@0200460420003082N86@00000P0306P068e900I@00P8HT@0mO000m0001?10600g40Lm00@6L0470P1001640006600e120388080040>H6m8000000410<0Hm760m000A88008014>3080m@2006000P00P90>080A0eOH0008H0P@mT4PSe083PH06000P3P@<10H4e1T1020400L40f0020003102e@010@808H0100200?0000L8eP1000PeP310080020P30000e406@000q90PQ0L00800eSm0H0L@00Pe060PQ8e30@0<00LPSQ180008PPP1200400800S003>604000P0426@00@e0000008LT104mAe100P10P0200P002V002L200000<00e38I00308P0822P3I08P@000PQ0400Q0P000<404H0201H0000PP11<008080000PS3B0100RP0P42<A400P000400080f04efe100012P1000e04Lq000q41000PPP0P38e10408s0026P70@>01000>014<010P08061@8m0400L0200eH60@21H000PT005010300PA607P@g0100e3;804000e30R3000401701000P04m@0804<1P10P0e3040R9P01Iq033OP90@<:208170408000P00030206440@@0201e8400<0T0001P@81RP0S100148600P1800e1e000000m00T9080419302060010m08H04q1P3fCPP000020080ee1>f<PA80<N60120000080P100030P0644PPP@480P800Pt0420000Te1001V3>P04H<00000000Ae0H0240e03P00820U12@003800Pb5q100q180hA0Q00@430080@PC@e802008>722600P00>000040VH40?142010800P106@3008P0220e7P<900mi080m10801000BP1I0460P083008200A2e102802S1Tq100<C00QA4010P006@8P10R1PI00108802<600406N000080<HH0s100100H000207@000e703000>PI@00070e0e00qQ0018>0Pt081@4002I2O208P1PS00<0001Tn3108N0011<064028710P1001470432@8@00m73046NeA008200e0sQ916e1<07H40<H000@>14000L0000036000P0eTOP1<H>20tPQ1080@TI0t40001PS14010PP9Pn10@e4921B0L40P?23000P00660m41@Hg0Pe170<sOe?00@210P4<010<0@<@>mH0@N49008@0204e<00T0H6e00P1N060180060hP114e40@@Pq0100CP016000eP32010ePPA>000@88P1R401001e426e01@mS3ee110<T?e008Q70000802080HH00e000V0CHP0P1404R80m010?0@0@24048Q000>0PQ1002030e0@0200h00000P1q0020000002:@000P421R801002001;e0SCP7001200<49P000060@80H@8@H0Pe10P00061PMN200<@418000>1?0P@@844403000?0P3200<000P100L00P00000m10002H000004000262000T0P000<4002P0P3030000P982AP08004@PL00@08002e00010803060L000@01@004:2?0P00030400002>@P44H2L00340P0030P10800eP100PL@6104e0200f380004P0@8H40000P020P0000eH021P4PP046Pt00P@3004H000B0<0W00PT000e0301<404>00400P0400P9>LRS0<HV00P0800006P162g00001410C@600>0<200P4@0000P10K00@000480P03>0e08360P90@0240908Pm300qH040N080210P00R0P0262I<00N00000008000?6LPh1meO2010eL000403<P3002004000080@@0H000P8B0000m10000D00P<00e1104P0<0N0PQ00@280148en?00W0g<0<4H401001002V00<01P08e00020100918N6eeSSe@@0000044P04428P70H0<00@HP1e4m10008e4Iq0000P000006@0000P0<00000L@sA4300@00R14NV0?2021tI0<>m0P0173000s00803000e70200000@00g41f04e@@0P0080T00?L6@090P@N<8P0P3P8I22000084qe3000040801P0200P0000080s0hP8308P00107L00@4002Le0L@40000tC004L8P803002<86<04eP3e00R002088A@4P9@@0400BPq000;07LPP006700@0>0008H00P30P103P@V000600P800H000q020940HP30006801P004<0eOHP40380sS0@0H@0He020080s404083008290>P18P08mhH00?000000000<7q0008442004@@000N0041001100Pq060L00<H00e@00q1201002040210000P90<0040@P?01L0eSf00H00e002I40@670818P3P00>0<62@00800000306001HP00m7P0008<8>00L0808000000@000024e100H0T0H040o00g300B1028P18R01P101P0010000Iqf<00PW08000@0?2N4404618000100H<<048e302000@T38<0e0@0A0840Hh000e?0@<1800002000e000046P100n002P003q00P1L0<1040000000P101030000T0PeS9P0PW000@0<8K0e09P<00@e0000188020@06<00e0@e0m<08000B<883@0421eL0P820140020@0P110OL0P008H2140084T00P1<Q890q03000004000000J44010R1100eW024P080h4P001e00PQ1@070080R0P1<q0000000><00004T0@8200<00e8Q08T134006m040100Ve0H00m@0300PP00100100A9eIP70010020@0@08208000T1S0PP41L8P3I0282001000002m9>20<6010e0P0000040<H0@><70PP724000000P1802P?009m04A2026P1000m1020201100001000@m1018000070B0e3060m000e340PQ01g0m1A88041T10401@4POH0486400e000@00@00H00em938PQ70?01832000880P1101n<80234>0000@m1020621P404e1T00PP080e0002qOB@010>3e1m03?004N01Q0@0@0004372082e0002@0006820e000@0e000e00eP02<m7?8:eS16O<00?8000603q0A06H0s1P@2?01m00000P?020Cq1000870eI004H60@<06P3P1P126008801P9@0@0P00260000e180020006@>0e020m0QQ00P40P0000@0HH2q424h8601<000<02H000<e8T4Pf060@LP0002P<000400e00f700<e00800000803P10H0430000AP0?0@HPV00<0100f30000<0010P0q121P06m00P40T10P00Pe0@800<S96P18H04L00H0000P700mI04020P0@4000<00000P04R306<P0P<01020P06eC8H00O0002h00>0Peh020HV0P1PS100RL000a38s97008<X102>0T00400PQ7H800m7?6010>00e00<0@600300eA08000P1I001P30P908000T300N40060122@01L@s<H0P4P102H0A>00100<0H80P70310000000m4@L0Be0144362L00@8008046A008m0080@06000@020@>002P00R0P@04P9J0Ph00C062020@<Q70@L0140B0200S4Le0@s00T00L@0T0P110000<0043<600000000P0P0@080068234889P00H60803Pn?e000@006810P1000<000W13P11P0B01R00g002040020H40000L06<0P0704O4tP1Pt00400800P00018B028@880800280028009V140820404300T000P04Pe020C2e0Q10006e1802402<0P4s1>T3000R01P10P0@0e00041e40000f0880T3@6>C8W0P0mn<80P900P13800000@HmAP00@0L@000g470000m108280004000P00Rh46030e0R80024e@m04q068PT8620m3300V93000P1e00018q1P0<00>00000q30H8Q000e0et8160108203m120H0eHe0e13Qfm0<0B2040001m1000@000>0P01836QH<eT008T8002mmmHe0T10827I641PP14@Ne302000em002eqSP17@0>00003i1000P000q80n10600<@0838361400ne0@460en0qe440820P0mf000P0H0>0T01@210HL00760<1P040Q8O03060@2<m?400Pf0eAP30200008000@s100600H8P413Pf400e1P@e40e02>4@<@001>22f7020Q0H80@PP9eQ089H4@00m106400PeN0P120000@H2016086000060e029<0P580B000f000@000200@000f0@P100090eA4133TA>08P11f160g@0>0<@PP10N20g7030e0e8PP00I0P880@4@00<304<0e0nq300P40e0Q@4P1V0H0010000P70>P@P100PP00B00108004000000A7P0200P?1e30166e1<P<6e10040P@800<00f12<1@04020e1g?T010f401H0F>mP08>84<H09HT10e000q7Pe<80H2T10@0006304>0C0900T114<08A001000P0B203600008P02q?2@6sP1007>e10m4<PP<00408W3<0@440@0P0P9148P0Am<2o868m008L0><@0N04010000q908@08@0010e100420H@020C00?00H40>g@0230400s00860P00m002QO62<q710470@400800P?P12H00?800028eP1001010000m@8e@>0000040q@00>30e34041q1000002@004010@0PPA000P0401P0@408Vh0R3<00PL00008P05q3101?>T0m3109303000m120?110000400102HPP7@02001000T01eQ<0204060m000?20@4000Cm0P00P16009<00PC00P3400RP100P0@0m04P876e0PPH4000100><0CP39H00m1P00016060e10<t0040000201270P0480@01108<002mT80000040mP00@4108080W0013040400800@2300030607Q12@qCm0W08PP?0000fI<0800806800PS@0901100@00@2e0P108>0PS12P04eC0N0@0000P00300N0H6BmI0TL0002tP00P<<P0000620020>0<00m00P378@000<0?P0008Sn120H00t00@0R004000000H802R00qP1@00e9200P0020@6P1V00qS8PS@sI0H000Q44600q0eT3mA0sW06e02e80PHm01@P0400260k1m4Q010036HP1@00BH004080<100B02S10H0T00<000@108002008@00P@007q00P01T00103800m30P0gtf001004700000004TeS4e140P000m=Rn002e00841T14R0e0W029026n0A0@0000060O@<04120tQf101q108081g200@064e008800804m700P?418000080P00P0stS3300>86210000040061008100H0HC4404P0@00828QLP0R0P10tH0<m000@40000<Pt@02s302>Q3k0@<@000@0Re00P00080P4@04H@0mt40@L038P00080002003OV01002@640@@04040040600P0P0004800>00P00940360101004s908P00008020e0@2102<000001L0@4@01000Qqf040000PQ7eP80P8mq90@m0?0Q400180040e3LL000230<@B0@040?3H<@006@@0@020800600V10?H0?00000006N640000400008e1000030@P030080@600@404fnf080Tf100?0Q00Rt1mm@@m0Ne1000Cm00qne1H4000740L0<30040hQAqn048000@000801000?009H0L0@0@060744L6000<0@010PS000010100@0096H<00m000hff1000S00060s08S338mmPqHmmC014e110gfQ110P06s02@f<2P000R10mt100100P0000HB00R880@00H0T3P34634<<4400g3@0364t10g800000@82H6q400P00PSCe?0<0600060V0eW30<e40>1e80P00P1@0R1TC400H0s1208A000084200?0020000P002@004P000000m00100<>39m0421031@0660qC0g9000@0080e3H000400PQ00C0?0>130?0490140H04H00e00@e0QA00430C0@@>04030000080P00P0>0000060T0103048<?2010103000000Tf014P1240H0468@3001B8@q0060e300H@81PQ1002010T140s70200m0e08e02h1H0HP7P00<00R3ge10004<@0028V0000<LP7P110260000@8@8>000X404220@00000P4Ph000L802000@000<P02P70e304mP9PW000@T0000381q4000ge020@032q3N1@0>P@0O0<V73S0>00m1m401At90008<Pq@220020R90P8P0B020P400032<4000000eh000q0P1000m08040180?00204831e71m0P830084m7L004Pte160@062m3NV0040m1?H000260<00m0P7000m0000H6eP1040020sA0T0P03080000082304024e0QQS0308C000e3H@8040100s00000860H>3m001>n3e@P370q3mWP?4000>R84?V?000m?<00H008P80<1001000P000Hq3s0344T0604@0m1046RA0009806708120P0n?70W00B400e0HP0@01002>18081000002f00C6P1e10R30ORe1PO00006g98>6?000m9803@0Q04@083800H0P0000m@2<0>B>40L20@0mU00N6@040R103O0@20044089020B2L08P0mP1410P8206H0e120P004g80L6RAH00030NPQ10t10Ne4q78N>>0T3m10672001200820L04T00000e34<B<000@0<2mLqHe02O0000226SH0@080>000A00P0PP0@01eP0020Ll406@LP32V4BTLq80802AH00010<0Sh0600<e8H0<0082m0P106?2084380L20@P047e001P3<LP0P0000H6e1m1m02N000064e3@800@<e00004000@0A002P0@04POP00>@L0208@<PHm90006A00220080Wt14000L880480H0@00304720806@H@00P000<e10<00<8P100004H0B0P10N0<80000mP708H00<P00000P00@0200000qQ80OP00T@<0000080emH040600022P010s9h8T00HH>00P000@@400472000egf0TP01100010000@0000000L00O02<@L@800200e07400000T006@8280H80@6000We80>S8041<4P00P080804<H<003T7PH20m1sQH0Q@eO000P100P0P40<0L0>0<g1T10000000003@00000206m04L00000PH0c040@00480020eO07Rt3<0406e70803P026R@060481@013@68000P@106010A00e1s0AHN0P400203@4000028004@P04H01@0P1P02060P0T100282008@000004e1>0>70006802W0Pn04PPW000@6f708m30106R10400120102e?00T1026HH010e0<23L8@@@PP00<60nL<0000P8000003400eI001h030@00@P1004@00000@@41200300P72P00L0P70T108P071@000P440s00R0>040008A40000AN1000046mAPP3@PH>2<00SP0e04L40e0L40300O030006000B>0022020P00P010000088e180012100P00<7V10He110m3080003H000000@s@02P?000020000e0PO<0100Pm7p10P1@0H02802027000400R1N01P00?110004001<<2I0004>P060012200RePP10000200LP10H>TL0He1R083X@20000P@48n0Pe1<0e?206P1000H@6m00ee00Qe330001P@400@0200H00010472m0103000P0@0010080et0424HP@P0802RP14P11320@e1000034080m0A000P1000000002060NPTP100@NP7<000H0q0PQ00000e0f0CJ0020n44P30000e2001082PA6000100B0000<>080Pq1200@em08000PQA4P92<804e1P900040@0e0R0H000@<000@04600@>00P10Q@0Ph82004B800002000s0f0ee0042A0007P00A@<0030@000@P0000H20000@H0010P70@0e0@00@0003Q00@00e0603BB20041g1P0PQ00000@40P0@4O80m808P000H00S@>080e100=@6000q100XQ880T@00100AXAL<0160P1@P0H0080L0P00T1e80Q003008@2000@0002P300P0P0<04004m04600000200T000<0P1X<0@00@g000@004030<P000A00:0H<04H600<1100P80P00100RL<e3s103@P1H00<0e1040L6e8qf0030000000P0010207e4000P<300<0m10?0@000401800R<P03090e30Hs1000000020e00P0R12i0e?08H41000600080Tn1214T0Le7<03>0eL04098P3240@4n@<e106P01040Ne7P7P30N01080P<V10@0HPP72P8804P10002@0?s100Hm0VQ900P@20@40P010968440008eP<00002Q30H0sh7<30L0eP40P3T0Pm0001PQ7084R46P0030>4Q300HNP30611:>3000048610P3LPQ18PPQ04Q1001600>sA02@eS70@00Pn3PP80086007LHH000Ie7m0001PSS4m1qS?<20O0QP000S014f13423t70H4W84P18V0>8St@0mt03947P?>6200P?8<30V3meQ1@m13P4h3Q?f70@NsfHTPe3?0@000t7QW901H>006LmI020";
const cacaCabe = (p)=>{
    const i = p[0] * 768 + p[1], c = RELEVO.charCodeAt(Math.floor(i / 6));
    return ((c > 96 ? c - 53 : c - 48) >> i % 6 & 1) === 1;
};
const CACA = RULES.cacadas;
const cacaEspecie = (e)=>Object.hasOwn(CACA.especies, e) ? CACA.especies[e] : null;
const CACA_IDS = Object.keys(CACA.especies);
const CACA_COMUNS = CACA_IDS.filter((e)=>!cacaEspecie(e).covil && !cacaEspecie(e).encontro);
const CACA_COVIS = CACA_IDS.filter((e)=>cacaEspecie(e).covil);
const CACA_CHEFES = CACA_IDS.filter((e)=>cacaEspecie(e).encontro);
const CACA_TROFEUS = [
    'presa',
    'insignia',
    'runa',
    'cinza'
];
const cacaHp = (a)=>a.reduce((n, v, i)=>n + v * stats[i][2], 0);
function cacaTerreno(p) {
    return inRealm(p) && cacaCabe(p);
}
function cacaAperto(p, raio, limite = 0) {
    let n = 0;
    for(let x = -raio; x <= raio; x++)for(let y = -raio; y <= raio; y++)if ((x || y) && inRealm([
        p[0] + x,
        p[1] + y
    ])) {
        const k = tile([
            p[0] + x,
            p[1] + y
        ]).k;
        if (k !== 7 && ++n > limite) return true;
    }
    return false;
}
const cacaPertoDeCidade = (w, p, folga = CACA.folgaCidade)=>governors(w).some((b)=>Math.abs(b.base[0] - p[0]) <= folga && Math.abs(b.base[1] - p[1]) <= folga);
const cacaDesloc = (cx, cy)=>mix(cx, cy, 9) % CACA.cicloMs;
function cacaNivelLocal(p, h) {
    const [i, dentro] = regiaoFaixa(p), [lo, hi] = CACA.regioes[i];
    return lo + Math.min(hi - lo, Math.floor((hi - lo + 1) * (.3 * dentro + .7 * (h % 1000 / 1000) ** CACA.tendencia)));
}
function cacaSorte(ids, n, h) {
    const l = ids.filter((e)=>{
        const f = cacaEspecie(e);
        return n >= f.niveis[0] && n <= f.niveis[1];
    });
    if (!l.length) return null;
    let x = h % l.reduce((t, e)=>t + cacaEspecie(e).peso, 0);
    for (const e of l){
        x -= cacaEspecie(e).peso;
        if (x < 0) return e;
    }
    return l[0];
}
const cacaMemo = new Map();
function cacaNasce(cx, cy, vaga, epoca, g) {
    const k = cx + '.' + cy + '.' + vaga + '.' + epoca + '.' + g;
    let r = cacaMemo.get(k);
    if (r !== undefined) return r;
    r = null;
    const faixa = (vaga + mix(cx, cy)) % 4, lado = CACA.celula;
    for(let t = 0; t < 36 && !r; t++){
        const h = mix(cx, cy, vaga, epoca, g, t), p = [
            cx * lado + faixa * (lado / 4) + h % (lado / 4),
            cy * lado + (h >>> 7) % lado
        ];
        if (!cacaTerreno(p)) continue;
        const invasao = vaga === CACA.vagas, x = mix(h, p[0], p[1]), n = invasao ? 4 + x % Math.max(1, regiaoFaixa(p)[0] ? 37 : 29) : cacaNivelLocal(p, x), e = cacaSorte(invasao ? CACA_COVIS : CACA_COMUNS, n, x >>> 11);
        if (e) r = {
            e,
            n,
            p
        };
    }
    if (cacaMemo.size > 24000) cacaMemo.clear();
    cacaMemo.set(k, r);
    return r;
}
function invasaoInfo(t) {
    const v = CACA.invasao, semana = periodWeek(t), ini = (semana * 7 - 3 + v.dia) * day, fim = ini + v.duracaoMs;
    return {
        semana,
        inicio: ini,
        fim,
        ativa: t >= ini && t < fim,
        proxima: t < ini ? ini : ini + 7 * day
    };
}
function cacaVaga(w, cx, cy, vaga, t) {
    let epoca, fim;
    if (vaga === CACA.vagas) {
        const v = invasaoInfo(t);
        if (!v.ativa) return null;
        const c = Math.floor((t - v.inicio) / CACA.invasao.cicloMs);
        epoca = v.semana * 100 + c;
        fim = Math.min(v.fim, v.inicio + (c + 1) * CACA.invasao.cicloMs);
    } else {
        const d = cacaDesloc(cx, cy);
        epoca = Math.floor((t + d) / CACA.cicloMs);
        fim = (epoca + 1) * CACA.cicloMs - d;
    }
    const chave = cx + '.' + cy + '.' + vaga, rec = w.cacadas?.vagas?.[chave], vale = rec && rec.e === epoca;
    if (vale && rec.ate > t) return null;
    const g = vale ? rec.g : 0, b = cacaNasce(cx, cy, vaga, epoca, g);
    if (!b || cacaPertoDeCidade(w, b.p) || (w.cacadas?.chefes || []).some((c)=>Math.abs(c.p[0] - b.p[0]) <= 2 && Math.abs(c.p[1] - b.p[1]) <= 2)) return null;
    return {
        id: chave + ':' + epoca + ':' + g,
        e: b.e,
        n: b.n,
        p: b.p,
        chave,
        epoca,
        g,
        fim,
        ...vale && rec.v ? {
            v: rec.v
        } : {}
    };
}
function monstroEm(w, p, t = w.t) {
    const c = chefeEm(w, p, t);
    if (c) return c;
    if (!inRealm(p)) return null;
    const cx = Math.floor(p[0] / CACA.celula), cy = Math.floor(p[1] / CACA.celula);
    for(let v = 0; v <= CACA.vagas; v++){
        const m = cacaVaga(w, cx, cy, v, t);
        if (m && same(m.p, p)) return m;
    }
    return null;
}
function monstrosEntre(w, x0, y0, x1, y1, t = w.t) {
    const out = [], l = CACA.celula, lim = Math.ceil(size / l) - 1, dentro = (p)=>p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1;
    for(let cx = Math.max(0, Math.floor(x0 / l)); cx <= Math.min(lim, Math.floor(x1 / l)); cx++)for(let cy = Math.max(0, Math.floor(y0 / l)); cy <= Math.min(lim, Math.floor(y1 / l)); cy++)for(let v = 0; v <= CACA.vagas; v++){
        const m = cacaVaga(w, cx, cy, v, t);
        if (m && dentro(m.p)) out.push(m);
    }
    for (const c of w.cacadas?.chefes || [])if (dentro(c.p)) out.push(chefeAlvo(c));
    return out;
}
const monstrosPerto = (w, p, raio, t = w.t)=>monstrosEntre(w, p[0] - raio, p[1] - raio, p[0] + raio, p[1] + raio, t).filter((m)=>distance(m.p, p) <= raio);
function cacaBusca(w, s, { especie = '', de = 1, ate = MAX_LEVEL, dificuldade = -1, ordem = 'distancia', limite = 12 } = {}) {
    let l = monstrosPerto(w, s.base, CACA.raioBusca, s.t).filter((m)=>(!especie || m.e === especie) && m.n >= de && m.n <= ate).map((m)=>({
            ...m,
            d: distance(m.p, s.base)
        }));
    l.sort((a, b)=>ordem === 'nivel' ? b.n - a.n || a.d - b.d : a.d - b.d || a.n - b.n);
    if (dificuldade >= 0 || ordem === 'dificuldade') {
        let x = l.slice(0, 60).map((m)=>{
            const e = cacaEscala(w, s, m);
            return {
                ...m,
                dificuldade: cacaBloqueio(s, m) ? 4 : e ? e.dificuldade : 4
            };
        });
        if (dificuldade >= 0) x = x.filter((m)=>m.dificuldade === dificuldade);
        if (ordem === 'dificuldade') x.sort((a, b)=>a.dificuldade - b.dificuldade || a.d - b.d);
        l = x;
    }
    return l.slice(0, limite);
}
const cacaForca = (n)=>CACA.forca[0] * n ** CACA.forca[1];
const cacaMonta = (tropa, total)=>tropa.map((f, i)=>f ? Math.max(1, Math.round(total * f / CACA.pesoClasse[i])) : 0);
const cacaTropa = (e, n)=>{
    const f = cacaEspecie(e);
    return cacaMonta(f.fases ? f.fases[0].tropa : f.tropa, cacaForca(n) * f.vulto);
};
const cacaPostura = (g)=>activeFormation(g, 2) || activeFormation(g, 1);
function chefeFase(c) {
    const f = cacaEspecie(c.e).fases, x = c.vida / Math.max(1, c.total);
    let k = 0;
    for(let i = 1; i < f.length; i++)if (x <= f[i].ate) k = i;
    return k;
}
function cacaFrente(w, m, grupos = 1) {
    const f = cacaEspecie(m.e);
    if (!f.encontro) {
        const cheia = cacaTropa(m.e, m.n);
        return {
            guarda: m.v ? m.v.slice() : cheia,
            cheia,
            muro: 0,
            ataque: f.ataque,
            fase: -1
        };
    }
    const c = (w.cacadas?.chefes || []).find((c)=>c.id === m.id), fase = c ? chefeFase(c) : 0, x = f.fases[fase];
    let guarda = cacaMonta(x.tropa, cacaForca(m.n) * f.vulto * grupos);
    const cheia = guarda.slice(), hp = cacaHp(guarda), resta = c ? c.vida : hp;
    if (resta < hp) guarda = guarda.map((v)=>v ? Math.ceil(v * resta / hp) : 0);
    return {
        guarda,
        cheia,
        muro: x.muro,
        ataque: f.ataque + x.ataque,
        fase
    };
}
const cacaVida = (w, m)=>{
    const c = cacaEspecie(m.e).encontro && (w.cacadas?.chefes || []).find((c)=>c.id === m.id);
    if (c) return {
        vida: c.vida,
        total: c.total
    };
    const total = cacaHp(cacaTropa(m.e, m.n));
    return {
        vida: m.v ? cacaHp(m.v) : total,
        total
    };
};
const cacaGrau = (s, e)=>CACA.saber.graus.filter((n)=>(s.caca?.abates?.[e] || 0) >= n).length;
function cacaLuta(w, s, m, a, formation = 0, j, extra = {}) {
    const x = cacaFrente(w, m, extra.grupos || 1), bonus = attackSkill(s, j) + cacaGrau(s, m.e) * CACA.saber.ataque + (extra.bonus || 0);
    const r = fight(a, x.guarda, bonus, x.muro, x.ataque, formation, cacaPostura(x.guarda), extra.kit || combatKit(s));
    const caem = cacaEspecie(m.e).encontro ? CACA.chefe.baixas : 1 - CACA.leves;
    r.left = r.left.map((v, i)=>a[i] - Math.ceil((a[i] - v) * caem));
    return {
        ...x,
        bonus,
        r
    };
}
const CACA_DIFICULDADE = [
    'Fácil',
    'Equilibrada',
    'Difícil',
    'Perigosa',
    'Fora de alcance'
];
const cacaComandante = (s)=>officers.find((x)=>!s.jobs.some((j)=>j.q === x));
function cacaPrevia(w, s, m, a, formation = 0, q = cacaComandante(s)) {
    const l = cacaLuta(w, s, m, a, formation, q ? {
        q
    } : undefined), tropa = sum(a), perdas = tropa ? 1 - sum(l.r.left) / tropa : 1, dano = Math.min(cacaHp(l.guarda), cacaHp(l.guarda) - cacaHp(l.r.enemy)), parte = dano / Math.max(1, cacaHp(l.guarda));
    const chefe = !!cacaEspecie(m.e).encontro, dificuldade = !l.r.win ? chefe && parte >= .6 ? 2 : 3 : perdas <= .08 ? 0 : perdas <= (chefe ? .35 : .2) ? 1 : 2;
    return {
        ...l,
        perdas,
        dano,
        parte,
        dificuldade,
        mortos: sum(cacaDestino(s, m, a, l.r.left).loss)
    };
}
function cacaEscala(w, s, m, q = cacaComandante(s)) {
    const casa = s.army, teto = Math.min(sum(casa), marchSize(s));
    if (teto < 1) return null;
    const chefe = !!cacaEspecie(m.e).encontro, g = cacaFrente(w, m).guarda, alvo = [
        0,
        1,
        2,
        3
    ].reduce((k, i)=>g[i] * CACA.pesoClasse[i] > g[k] * CACA.pesoClasse[k] ? i : k, 0);
    const contra = COMBATE.contra.indexOf(alvo);
    const enche = (n, ordem)=>{
        if (ordem) {
            const a = zero();
            let r = n;
            for (const i of ordem){
                a[i] = Math.min(casa[i], r);
                r -= a[i];
            }
            return a;
        }
        const t = sum(casa), a = casa.map((v)=>Math.min(v, Math.floor(n * v / t)));
        let r = n - sum(a);
        for(let i = 0; i < 4 && r > 0; i++){
            const x = Math.min(r, casa[i] - a[i]);
            a[i] += x;
            r -= x;
        }
        return a;
    };
    const ordem = contra < 0 ? null : [
        contra,
        ...[
            0,
            2,
            1,
            3
        ].filter((i)=>i !== contra)
    ];
    let melhor = null;
    for (const f of chefe ? [
        1
    ] : [
        .15,
        .25,
        .4,
        .55,
        .7,
        .85,
        1
    ]){
        const n = Math.max(1, Math.ceil(teto * f));
        for (const a of [
            enche(n, null),
            ...ordem ? [
                enche(n, ordem)
            ] : []
        ])for(let k = 0; k < 4; k++){
            if (k && activeFormation(a, k) !== k) continue;
            const x = cacaPrevia(w, s, m, a, k, q), nota = x.r.win ? 1000 - x.perdas * 400 : x.parte * 500 - x.perdas * 20;
            if (!melhor || nota > melhor.nota + 1e-9) melhor = {
                a,
                formation: k,
                nota,
                ...x
            };
        }
        if (melhor?.r.win && melhor.perdas <= .06) break;
    }
    return melhor;
}
function cacaBloqueio(s, m) {
    const f = cacaEspecie(m.e);
    return s.levels[0] < f.castelo ? 'CASTELO' : !f.encontro && m.n > s.levels[0] + CACA.nivelAcima ? 'NIVEL' : '';
}
const cacaVazio = (s)=>({
        abates: {},
        melhor: {},
        primeiras: {},
        dano: {},
        dia: null,
        semana: null,
        hist: []
    });
const cacaDiaNovo = (s)=>({
        d: periodDay(s.t),
        c: s.levels[0],
        vigor: 0,
        vitorias: 0,
        especies: {},
        nivel: 0,
        achados: 0,
        pagos: []
    });
const cacaSemanaNova = (s)=>({
        w: periodWeek(s.t),
        c: s.levels[0],
        vigor: 0,
        vitorias: 0,
        dano: 0,
        especies: {},
        pagos: [],
        loja: {},
        covis: 0,
        invasao: []
    });
function cacaDe(s) {
    const c = s.caca || cacaVazio(s);
    return {
        ...c,
        dia: c.dia?.d === periodDay(s.t) ? c.dia : cacaDiaNovo(s),
        semana: c.semana?.w === periodWeek(s.t) ? c.semana : cacaSemanaNova(s)
    };
}
function cacaAbre(s) {
    return s.caca = cacaDe(s);
}
const cacaTotal = (s)=>Object.values(s.caca?.abates || {}).reduce((n, v)=>n + v, 0);
function cacaItens(s, itens, conta) {
    for (const [id, n] of Object.entries(itens)){
        const v = Math.min(n, itemLimit - itemCount(s, id));
        if (v <= 0) continue;
        modifyItem(s, id, v);
        if (conta) conta[id] = (conta[id] || 0) + v;
    }
}
const cacaRecursos = (n, vigor, fator = 1)=>{
    const v = CACA.recursos[0] * n ** CACA.recursos[1] * vigor * fator;
    return CACA.partilha.map((x)=>Math.round(x * v));
};
const cacaTrofeus = (m)=>{
    const f = cacaEspecie(m.e);
    return Math.max(1, Math.round(f.vigor * CACA.trofeuPorVigor * (1 + m.n / 40)));
};
function cacaAchado(m) {
    const h = mix(...m.id.split(/[.:]/).map(Number), m.n), f = cacaEspecie(m.e);
    if (h % 100 >= f.vigor * CACA.achadoPorVigor) return '';
    const l = CACA.achados.find((x)=>m.n <= x.ate).itens;
    return l[(h >>> 9) % l.length];
}
function cacaPremio(s, m) {
    const f = cacaEspecie(m.e), c = cacaDe(s), itens = {
        [f.trofeu]: cacaTrofeus(m)
    }, achado = f.encontro ? '' : cacaAchado(m);
    if (achado && c.dia.achados < CACA.achadosPorDia) itens[achado] = (itens[achado] || 0) + 1;
    const primeira = c.primeiras[m.e] === undefined ? CACA.primeira[f.encontro ? 'encontro' : f.covil ? 'covil' : 'comum'] : null;
    const farta = !f.encontro && c.dia.vitorias < CACA.fartura.vitorias;
    return {
        recursos: cacaRecursos(m.n, f.vigor, f.encontro ? CACA.chefe.recursos : farta ? CACA.fartura.fator : 1),
        itens,
        achado,
        primeira,
        farta
    };
}
function cacadaParte(w, s, { p, a, formation = 0, officer, alvo }, add, busy) {
    const m = monstroEm(w, p, s.t);
    check(m && (alvo === undefined || alvo === m.id), 'SEM_ALVO');
    check(Array.isArray(a) && a.length === 4 && a.every((v, k)=>Number.isSafeInteger(v) && v >= 0 && v <= s.army[k]) && sum(a) > 0 && sum(a) <= marchSize(s), 'INVALID');
    const b = cacaBloqueio(s, m);
    check(!b, b === 'NIVEL' ? 'NIVEL_ALTO' : 'REQUIREMENT');
    const f = cacaEspecie(m.e);
    check(vigorLivre(s) >= f.vigor, 'VIGOR');
    const q = officer ?? officers.find((x)=>!busy(x));
    check(officers.includes(q) && !busy(q) && s.jobs.filter((j)=>j.p).length < marchLimit(s), 'QUEUE_BUSY');
    vigorAcerta(s);
    add('out', q, {
        cost: zero(),
        sec: marchSeconds(w, s, p, a)
    }, {
        a: a.slice(),
        p: p.slice(),
        action: 'cacar',
        formation,
        challenge: 0,
        route: route(p, s.base),
        vigor: f.vigor,
        alvo: {
            id: m.id,
            e: m.e,
            n: m.n
        }
    });
    a.forEach((v, k)=>s.army[k] -= v);
    s.region.dispatches++;
}
function cacaVolta(s, j, ms, lutou = true) {
    back(s, j, ms);
    if (lutou) {
        j.start += CACA.combateMs;
        j.end += CACA.combateMs;
    }
}
function cacaDestino(s, m, a, left) {
    let livre = freeBeds(s);
    const w = zero(), loss = zero(), fr = cacaEspecie(m.e).encontro ? CACA.ferir.encontro : CACA.ferir.comum;
    for(let i = 0; i < 4; i++){
        const n = a[i] - left[i];
        w[i] = Math.min(livre, Math.ceil(fr * n));
        livre -= w[i];
        loss[i] = n - w[i];
    }
    return {
        w,
        loss
    };
}
function cacaBaixas(s, j, left) {
    const { w, loss } = cacaDestino(s, j.alvo, j.a, left);
    for(let i = 0; i < 4; i++)s.dead[i] += loss[i];
    j.wounds = w;
    j.loss = loss;
    j.a = left.slice();
}
function cacaConta(s, j, win, dano = 0) {
    const c = cacaAbre(s), { e, n } = j.alvo, f = cacaEspecie(e);
    c.dia.vigor += j.gasto || 0;
    c.semana.vigor += j.gasto || 0;
    if (f.encontro) {
        c.semana.dano += dano;
        c.dano[e] = (c.dano[e] || 0) + dano;
    }
    if (win && !f.encontro) {
        c.dia.vitorias++;
        c.semana.vitorias++;
        c.dia.nivel = Math.max(c.dia.nivel, n);
        c.dia.especies[e] = (c.dia.especies[e] || 0) + 1;
        c.semana.especies[e] = (c.semana.especies[e] || 0) + 1;
        c.abates[e] = (c.abates[e] || 0) + 1;
        c.melhor[e] = Math.max(c.melhor[e] || 0, n);
        if (f.covil) c.semana.covis += e === 'fortaleza' ? 3 : e === 'acampamento' ? 2 : 1;
    }
    if (s.story || s.human) {
        c.hist.unshift({
            t: s.t,
            e,
            n,
            v: win ? 1 : 0,
            b: sum(j.original) - sum(j.a),
            d: dano
        });
        c.hist.length = Math.min(c.hist.length, CACA.historico);
    }
    return c;
}
function cacadaChega(w, s, j) {
    const ms = travelDuration(j), f = cacaEspecie(j.alvo.e);
    j.original = j.a.slice();
    j.loot = zero();
    j.wounds = zero();
    j.loss = zero();
    if (f.encontro) {
        chefeAssalto(w, s, j, ms, [
            {
                b: s,
                j
            }
        ]);
        return;
    }
    const m = monstroEm(w, j.p, s.t);
    if (!m || m.id !== j.alvo.id) {
        cacaVolta(s, j, ms, false);
        report(s, j, 'Rastro perdido · vigor devolvido');
        return;
    }
    vigorCobra(s, j);
    const l = cacaLuta(w, s, m, j.a, j.formation || 0, j), premio = cacaPremio(s, m);
    j.guard = l.guarda.slice();
    j.battle = {
        ...l.r,
        bonus: l.bonus,
        wall: l.muro,
        rules: 3,
        versao: RULES_VERSION
    };
    cacaBaixas(s, j, l.r.left);
    const wc = w.cacadas ??= {}, vagas = wc.vagas ??= {};
    if (l.r.win) {
        vagas[m.chave] = {
            e: m.epoca,
            g: m.g + 1,
            ate: s.t + CACA.renasceMs
        };
        let vaga = premio.farta ? Infinity : cargo(s, j);
        j.loot = premio.recursos.map((v)=>{
            const n = Math.min(v, vaga);
            vaga -= n;
            return n;
        });
        const c = cacaConta(s, j, true);
        j.premio = {};
        cacaItens(s, premio.itens, j.premio);
        if (premio.achado && premio.itens[premio.achado]) c.dia.achados++;
        if (premio.primeira) {
            c.primeiras[m.e] = s.t;
            j.primeira = true;
            cacaItens(s, premio.primeira, j.premio);
        }
        addLordXP(s, Math.round(j.gasto * CACA.xpSenhorPorVigor));
        bump(s, 'cacadas', 1);
    } else {
        if (sum(l.r.enemy) < sum(l.guarda)) vagas[m.chave] = {
            e: m.epoca,
            g: m.g,
            ate: 0,
            v: l.r.enemy.slice()
        };
        cacaConta(s, j, false);
    }
    cacaVolta(s, j, ms);
    report(s, j, l.r.win ? f.covil ? 'Covil destruído' : 'Caçada vitoriosa' : 'Caçada malsucedida');
}
function cacaLimpa(w) {
    const v = w.cacadas?.vagas;
    if (!v) return;
    const semana = periodWeek(w.t);
    for(const k in v){
        const [cx, cy, n] = k.split('.').map(Number);
        if (n === CACA.vagas ? Math.floor(v[k].e / 100) < semana || !invasaoInfo(w.t).ativa : v[k].e < Math.floor((w.t + cacaDesloc(cx, cy)) / CACA.cicloMs)) delete v[k];
    }
}
const chefeAlvo = (c)=>({
        id: c.id,
        e: c.e,
        n: c.n,
        p: c.p,
        fim: c.vai
    });
const chefeEm = (w, p, t = w.t)=>{
    const c = (w.cacadas?.chefes || []).find((c)=>same(c.p, p) && c.vida > 0 && t < c.vai);
    return c ? chefeAlvo(c) : null;
};
const chefeDe = (w, id)=>(w.cacadas?.chefes || []).find((c)=>c.id === id);
const chefeCiclo = (e, t)=>{
    const f = cacaEspecie(e);
    return Math.floor((t - f.inicioMs) / f.cicloMs);
};
const chefeInicio = (e, c)=>{
    const f = cacaEspecie(e);
    return c * f.cicloMs + f.inicioMs;
};
function chefeSino(w, limite) {
    let n = Infinity;
    for (const c of w.cacadas?.chefes || [])n = Math.min(n, c.vai);
    for (const e of CACA_CHEFES){
        const agora = chefeCiclo(e, w.t), marca = w.cacadas?.marca?.[e];
        n = Math.min(n, marca === undefined || marca < agora ? w.t : chefeInicio(e, agora + 1));
    }
    return n <= limite ? Math.max(n, w.t) : Infinity;
}
function chefesAtualiza(w, t) {
    const c = w.cacadas ??= {};
    c.chefes ??= [];
    c.marca ??= {};
    c.historico ??= [];
    for (const x of c.chefes.filter((x)=>x.vai <= t))chefeEncerra(w, x, false, t);
    for (const e of CACA_CHEFES){
        const ciclo = chefeCiclo(e, t);
        if (c.marca[e] !== undefined && c.marca[e] >= ciclo) continue;
        c.marca[e] = ciclo;
        const f = cacaEspecie(e), vai = chefeInicio(e, ciclo) + f.permanenciaMs;
        if (t >= vai) continue;
        const fortes = governors(w).map((b)=>b.levels[0]).sort((a, b)=>b - a).slice(0, 3), n = Math.min(f.niveis[1], Math.round(sum(fortes) / fortes.length));
        if (fortes[0] < f.castelo) continue;
        const nivel = Math.max(f.niveis[0], n), p = chefeLugar(w, e, ciclo);
        if (!p) continue;
        const total = Math.round(cacaHp(cacaTropa(e, nivel)) * f.assaltos);
        c.chefes.push({
            id: e + ':' + ciclo,
            e,
            n: nivel,
            p,
            nasce: t,
            vai,
            total,
            vida: total,
            dano: {},
            golpes: {}
        });
        w.v++;
        if (e === 'gigante') for(let i = 2; i < PROVINCIAS.length; i++){
            const q = chefeLugar(w, e, ciclo, i);
            if (!q) continue;
            const m = Math.max(f.niveis[0], Math.min(f.niveis[1], nivel - 3 + mix(ciclo, i, 41) % 6)), vida = Math.round(cacaHp(cacaTropa(e, m)) * f.assaltos);
            c.chefes.push({
                id: e + ':' + ciclo + ':p' + i,
                e,
                n: m,
                p: q,
                prov: i,
                nasce: t,
                vai,
                total: vida,
                vida,
                dano: {},
                golpes: {}
            });
        }
    }
}
function chefeLugar(w, e, ciclo, prov = 0) {
    const [lo, hi] = prov ? CACA.chefe.anelProvincia : cacaEspecie(e).anel, k = CACA_CHEFES.indexOf(e) + prov * 10, centro = PROVINCIA_SEDES[prov];
    const largo = (p)=>cacaTerreno([
            p[0] + 1,
            p[1]
        ]) && cacaTerreno([
            p[0],
            p[1] + 1
        ]);
    for(let t = 0; t < 260; t++){
        const h = mix(ciclo, k, t), r = lo + (h >>> 9) % (hi - lo + 1), ang = h % 360 * Math.PI / 180, p = [
            Math.round(centro[0] + Math.cos(ang) * r),
            Math.round(centro[1] + Math.sin(ang) * r)
        ];
        if (cacaTerreno(p) && (t >= 200 || largo(p)) && !cacaPertoDeCidade(w, p, 4) && !cacaAperto(p, 2, t < 20 ? 1 : t < 60 ? 3 : 24) && !(w.cacadas.chefes || []).some((c)=>distance(c.p, p) < 8)) return p;
    }
    return null;
}
function chefeAssalto(w, s, j, ms, todos) {
    const c = chefeDe(w, j.alvo.id), solta = ()=>{
        for (const x of todos)if (x.j !== j) x.j.end = Math.max(x.b.t, s.t);
    };
    if (!c || c.vida <= 0 || c.vai <= s.t) {
        solta();
        cacaVolta(s, j, ms, false);
        report(s, j, 'Rastro perdido · vigor devolvido');
        return;
    }
    const m = chefeAlvo(c), f = cacaEspecie(c.e), total = [
        0,
        1,
        2,
        3
    ].map((u)=>todos.reduce((n, x)=>n + x.j.a[u], 0)), junto = todos.length > 1;
    const l = cacaLuta(w, s, m, total, j.formation || 0, j, junto ? {
        grupos: todos.length,
        bonus: CACA.chefe.conjunto,
        kit: rallyKit(todos)
    } : {});
    const dano = Math.max(0, Math.min(c.vida, cacaHp(l.guarda) - cacaHp(l.r.enemy))), frente = Math.max(1, cacaHp(l.cheia)), sobra = junto ? shareLosses(todos.map((x)=>x.j.a), l.r.left) : [
        l.r.left
    ];
    const enviados = sum(total);
    let dado = 0;
    c.vida -= dano;
    todos.forEach((x, i)=>{
        const quem = governors(w).indexOf(x.b), parte = i === todos.length - 1 ? dano - dado : Math.floor(dano * sum(x.j.a) / Math.max(1, enviados));
        dado += parte;
        x.j.original = x.j.a.slice();
        x.j.loot = zero();
        x.j.alvo = {
            ...j.alvo
        };
        vigorCobra(x.b, x.j);
        cacaBaixas(x.b, x.j, sobra[i]);
        x.j.guard = l.guarda.slice();
        x.j.battle = {
            ...l.r,
            bonus: l.bonus,
            wall: l.muro,
            rules: 3,
            versao: RULES_VERSION
        };
        x.j.dano = parte;
        x.j.fase = l.fase;
        c.dano[quem] = (c.dano[quem] || 0) + parte;
        c.golpes[quem] = (c.golpes[quem] || 0) + 1;
        let vaga = cargo(x.b, x.j);
        x.j.loot = cacaRecursos(c.n, f.vigor, CACA.chefe.recursos * parte * todos.length / frente).map((v)=>{
            const n = Math.min(v, vaga);
            vaga -= n;
            return n;
        });
        cacaConta(x.b, x.j, l.r.win, parte);
        addLordXP(x.b, Math.round((x.j.gasto || 0) * CACA.xpSenhorPorVigor));
        if (x.j === j) cacaVolta(x.b, x.j, ms);
        else x.j.end = Math.max(x.b.t, s.t) + CACA.combateMs;
        report(x.b, x.j, junto ? 'Assalto conjunto ao chefe' : 'Assalto ao chefe');
    });
    if (c.vida <= 0) chefeEncerra(w, c, true, s.t);
}
function chefeEncerra(w, c, venceu, t) {
    const lista = w.cacadas, f = cacaEspecie(c.e);
    lista.chefes = lista.chefes.filter((x)=>x !== c);
    const rank = chefeRank(c);
    rank.forEach(([i, dano], pos)=>{
        const b = governors(w)[i], frac = dano / c.total;
        if (!b || frac < CACA.chefe.danoMinimo) return;
        const itens = chefePremio(c, frac, venceu), reg = cacaAbre(b);
        if (venceu) {
            reg.abates[c.e] = (reg.abates[c.e] || 0) + 1;
            reg.melhor[c.e] = Math.max(reg.melhor[c.e] || 0, c.n);
            bump(b, 'cacadas', 1);
            if (reg.primeiras[c.e] === undefined) {
                reg.primeiras[c.e] = t;
                for (const [k, n] of Object.entries(CACA.primeira.encontro))itens[k] = (itens[k] || 0) + n;
                if (b.vip) vipPontos(b, 'encontro', c.e, CACA_CHEFES.indexOf(c.e));
            }
        }
        if (b === w || b.human) postAdd(b, {
            id: 'chefe-' + c.id,
            cat: 'militar',
            de: 'Sir Aldric',
            t: Math.max(b.t, t),
            importante: true,
            titulo: venceu ? cacaNome(c.e) + ' caiu' : cacaNome(c.e) + ' foi embora',
            texto: tratar(b, 'Nossa parte foi ' + (frac * 100).toFixed(1).replace('.', ',') + '% do dano, ' + (pos + 1) + 'º lugar entre ' + rank.length + (rank.length > 1 ? ' casas' : ' casa') + '. ' + (venceu ? 'O vale dorme melhor hoje, {meu senhor|minha senhora}.' : 'Ele voltou ferido para a montanha. O que arrancamos dele é nosso.')),
            itens
        });
        else cacaItens(b, itens);
    });
    if (!c.prov || rank.length) lista.historico.unshift({
        id: c.id,
        e: c.e,
        n: c.n,
        p: c.p,
        t,
        venceu,
        total: c.total,
        dano: c.dano,
        golpes: c.golpes,
        ...c.prov ? {
            prov: c.prov
        } : {}
    });
    lista.historico.length = Math.min(lista.historico.length, CACA.chefe.historico);
    w.v++;
}
const chefeRank = (c)=>Object.entries(c.dano).filter(([, n])=>n > 0).map(([i, n])=>[
            +i,
            n
        ]).sort((a, b)=>b[1] - a[1] || a[0] - b[0]);
function chefePremio(c, frac, venceu) {
    const r = {}, f = cacaEspecie(c.e);
    for (const x of CACA.chefe.faixas)if (frac >= x.de) for (const [k, n] of Object.entries(x.itens))r[k] = (r[k] || 0) + n;
    r[f.trofeu] = Math.max(1, Math.round(CACA.chefe.trofeus * f.assaltos / 12 * frac * (venceu ? CACA.chefe.vitoria : 1)));
    return r;
}
function chefeConvoca(w, s, m, a, minutes, formation) {
    const f = cacaEspecie(m.e), sec = marchSeconds(w, s, m.p, a), c = chefeDe(w, m.id);
    check(!cacaBloqueio(s, m), 'REQUIREMENT');
    check(vigorLivre(s) >= f.vigor, 'VIGOR');
    check(c && s.t + minutes * 60000 + sec * 1000 < c.vai, 'SEM_ALVO');
    vigorAcerta(s);
    const j = rallyJob(s, a, {
        p: m.p.slice(),
        end: s.t + minutes * 60000,
        duration: 1000 * sec,
        rallyHost: true,
        formation,
        route: route(m.p, s.base),
        vigor: f.vigor,
        alvo: {
            id: m.id,
            e: m.e,
            n: m.n
        }
    });
    j.rally = j.id;
    chamarAliados(w, s, null);
}
function chefeResolveConjunto(w, s, j) {
    const ms = travelDuration(j);
    j.original = j.a.slice();
    j.loot = zero();
    j.wounds = zero();
    j.loss = zero();
    chefeAssalto(w, s, j, ms, [
        {
            b: s,
            j
        },
        ...rallyMembers(w, s, j.rally)
    ]);
}
function cacaContratos(s) {
    if (s.levels[0] < CACA.castelo) return [];
    const d = cacaDe(s).dia, v = CACA.contratos, h = mix(d.d, Math.floor(s.start / 1000), governorSeed(s)), l = CACA_COMUNS.filter((e)=>cacaEspecie(e).castelo <= d.c && cacaEspecie(e).niveis[1] >= d.c - 6), e = l[h % l.length], q = Math.max(2, Math.round(24 / cacaEspecie(e).vigor)), nivel = Math.max(4, d.c - 2);
    const r = [
        {
            texto: 'Gastar vigor em caçadas',
            meta: Math.round(v.vigor[0] + v.vigor[1] * d.c),
            atual: d.vigor
        },
        {
            texto: 'Vencer: ' + cacaNome(e),
            meta: q,
            atual: d.especies[e] || 0,
            especie: e
        },
        {
            texto: 'Vencer uma criatura de nível ' + nivel + ' ou mais',
            meta: 1,
            atual: +(d.nivel >= nivel),
            nivel
        }
    ];
    return r.map((x, i)=>({
            ...x,
            i,
            atual: Math.min(x.meta, x.atual),
            premio: v.recompensas[i],
            pago: d.pagos.includes(i),
            pronto: x.atual >= x.meta && !d.pagos.includes(i)
        }));
}
const governorSeed = (s)=>s.seat === undefined ? -1 >>> 0 : s.seat >>> 0;
const cacaTodos = (pagos, premio)=>({
        i: 3,
        premio,
        pago: pagos.includes(3),
        pronto: [
            0,
            1,
            2
        ].every((i)=>pagos.includes(i)) && !pagos.includes(3)
    });
function cacaSemana(s) {
    if (s.levels[0] < CACA.castelo) return [];
    const w = cacaDe(s).semana, v = CACA.semana, especies = Math.min(4, CACA_COMUNS.filter((e)=>cacaEspecie(e).castelo <= w.c).length), chefe = w.c >= cacaEspecie('gigante').castelo;
    const r = [
        {
            texto: 'Gastar vigor em caçadas',
            meta: v.vigor,
            atual: w.vigor
        },
        {
            texto: 'Vencer criaturas ou covis',
            meta: v.vitorias,
            atual: w.vitorias
        },
        chefe ? {
            texto: 'Ferir um chefe do reino',
            meta: 1,
            atual: +(w.dano > 0)
        } : {
            texto: 'Vencer espécies diferentes',
            meta: especies,
            atual: Object.keys(w.especies).length
        }
    ];
    return r.map((x, i)=>({
            ...x,
            i,
            atual: Math.min(x.meta, x.atual),
            premio: v.recompensas[i],
            pago: w.pagos.includes(i),
            pronto: x.atual >= x.meta && !w.pagos.includes(i)
        }));
}
function cacaInvasao(s) {
    const w = cacaDe(s).semana;
    return CACA.invasao.metas.map((meta, i)=>({
            i,
            meta,
            atual: Math.min(meta, w.covis),
            premio: CACA.invasao.recompensas[i],
            pago: w.invasao.includes(i),
            pronto: w.covis >= meta && !w.invasao.includes(i)
        }));
}
const cacaLoja = (s)=>{
    const w = cacaDe(s).semana;
    return CACA.loja.map((x)=>({
            ...x,
            feitas: w.loja[x.id] || 0,
            restam: Math.max(0, x.semana - (w.loja[x.id] || 0)),
            falta: Object.entries(x.custo).filter(([k, n])=>itemCount(s, k) < n).map(([k])=>k)
        }));
};
function cacaFechos(s) {
    const c = cacaDe(s);
    return {
        dia: cacaTodos(c.dia.pagos, CACA.contratos.todos),
        semana: cacaTodos(c.semana.pagos, CACA.semana.todos)
    };
}
const cacaProntas = (s)=>s.levels[0] < CACA.castelo ? 0 : [
        ...cacaContratos(s),
        ...cacaSemana(s),
        ...cacaInvasao(s)
    ].filter((x)=>x.pronto).length + [
        cacaFechos(s).dia,
        cacaFechos(s).semana
    ].filter((x)=>x.pronto).length;
function cacaPaga(s, itens, marca) {
    for (const [id, n] of Object.entries(itens))check(itemCount(s, id) + n <= itemLimit, 'ITEM_LIMIT');
    marca();
    for (const [id, n] of Object.entries(itens))modifyItem(s, id, n);
}
function cacaOrder(s, { op, i, id }) {
    check(s.levels[0] >= CACA.castelo, 'REQUIREMENT');
    const c = cacaAbre(s);
    const um = (lista, i)=>{
        const l = lista === 'contrato' ? cacaContratos(s) : lista === 'semana' ? cacaSemana(s) : cacaInvasao(s), x = i === 3 && lista !== 'invasao' ? cacaFechos(s)[lista === 'contrato' ? 'dia' : 'semana'] : l[i];
        check(x && x.pronto, 'REQUIREMENT');
        cacaPaga(s, x.premio, ()=>(lista === 'contrato' ? c.dia.pagos : lista === 'semana' ? c.semana.pagos : c.semana.invasao).push(i));
        if (lista === 'semana' && i === 3 && s.vip) vipPontos(s, 'cacada');
    };
    if (op === 'contrato' || op === 'semana' || op === 'invasao') {
        check(Number.isInteger(i) && i >= 0 && i <= 3, 'INVALID');
        um(op, i);
    } else if (op === 'tudo') {
        let n = 0;
        for (const l of [
            'contrato',
            'semana',
            'invasao'
        ])for(let i = 0; i < 4; i++){
            const x = i === 3 ? l === 'invasao' ? null : cacaFechos(s)[l === 'contrato' ? 'dia' : 'semana'] : (l === 'contrato' ? cacaContratos(s) : l === 'semana' ? cacaSemana(s) : cacaInvasao(s))[i];
            if (x?.pronto) {
                um(l, i);
                n++;
            }
        }
        check(n > 0, 'EMPTY');
    } else if (op === 'troca') {
        const x = cacaLoja(s).find((x)=>x.id === id);
        check(x, 'INVALID');
        check(x.restam > 0, 'LIMIT');
        check(!x.falta.length, 'ITEM_EMPTY');
        check(itemCount(s, x.id) + x.n <= itemLimit, 'ITEM_LIMIT');
        for (const [k, n] of Object.entries(x.custo))modifyItem(s, k, -n);
        modifyItem(s, x.id, x.n);
        c.semana.loja[x.id] = (c.semana.loja[x.id] || 0) + 1;
    } else check(false, 'INVALID');
}
function botChefe(w, b, i) {
    const c = (w.cacadas?.chefes || []).find((c)=>b.levels[0] >= cacaEspecie(c.e).castelo && (c.golpes[i + 1] || 0) < CACA.chefe.rivalAssaltos && vigorLivre(b) >= cacaEspecie(c.e).vigor && b.t > c.nasce + 3600000 * (2 + i) && distance(c.p, b.base) <= CACA.raioBusca);
    if (!c || !b.levels[3] || recovering(b)) return false;
    const a = botMarchArmy(b, .8), formation = activeFormation(a, 1);
    if (!sum(a)) return false;
    const e = cacaPrevia(w, b, chefeAlvo(c), a, formation);
    if (e.parte < .35 || e.perdas > .6) return false;
    act(b, 'march', {
        p: c.p.slice(),
        a,
        action: 'cacar',
        formation,
        alvo: c.id
    }, w);
    return true;
}
function botCaca(w, b, i) {
    if (!b.levels[3] || b.levels[0] < CACA.castelo || vigorLivre(b) < 40 || mix(Math.floor(b.t / RULES.mundo.turnoMs), i) % 4 || recovering(b)) return false;
    const a = botMarchArmy(b, .6), postura = activeFormation(a, 1);
    if (!sum(a)) return false;
    const l = monstrosPerto(w, b.base, 12, b.t).filter((m)=>!cacaEspecie(m.e).encontro && !cacaBloqueio(b, m) && m.n <= b.levels[0]).sort((x, y)=>y.n - x.n || distance(x.p, b.base) - distance(y.p, b.base)).slice(0, 2);
    for (const m of l){
        const e = cacaPrevia(w, b, m, a, postura);
        if (!e.r.win || e.perdas > .2) continue;
        act(b, 'march', {
            p: m.p.slice(),
            a,
            action: 'cacar',
            formation: postura,
            alvo: m.id
        }, w);
        return true;
    }
    return false;
}
const cacaFicha = (e)=>BESTIARIO.tipos.find((x)=>x.id === e) || BESTIARIO.acampamentos.find((x)=>x.id === e);
const cacaNome = (e)=>cacaFicha(e)?.nome || e;
function validCacaJob(j) {
    const nat = (n)=>Number.isSafeInteger(n) && n >= 0;
    if (j.vigor !== undefined && !(nat(j.vigor) && j.vigor <= VIGOR.maximo && j.alvo)) return false;
    if (j.alvo !== undefined && !(j.alvo && typeof j.alvo.id === 'string' && cacaEspecie(j.alvo.e) && nat(j.alvo.n) && j.alvo.n >= 1 && j.alvo.n <= MAX_LEVEL)) return false;
    if (j.action === 'cacar' && !j.alvo) return false;
    if ([
        j.gasto,
        j.dano
    ].some((n)=>n !== undefined && !nat(n))) return false;
    return j.premio === undefined || !!j.premio && typeof j.premio === 'object' && Object.entries(j.premio).every(([k, n])=>Object.hasOwn(itemsById, k) && nat(n));
}
function validCaca(s) {
    const c = s.caca, nat = (n)=>Number.isSafeInteger(n) && n >= 0, rec = (o, f = nat)=>!!o && typeof o === 'object' && !Array.isArray(o) && Object.entries(o).every(([k, n])=>cacaEspecie(k) && f(n)), marcas = (l, n)=>Array.isArray(l) && l.length <= n && new Set(l).size === l.length && l.every((i)=>nat(i) && i < n);
    if (c === undefined) return true;
    if (!c || typeof c !== 'object' || ![
        c.abates,
        c.melhor,
        c.primeiras,
        c.dano
    ].every((o)=>rec(o)) || !Array.isArray(c.hist) || c.hist.length > CACA.historico || !c.hist.every((h)=>h && nat(h.t) && cacaEspecie(h.e) && nat(h.n) && nat(h.b))) return false;
    const d = c.dia, w = c.semana;
    return !!d && nat(d.d) && d.d <= periodDay(s.t) && [
        d.c,
        d.vigor,
        d.vitorias,
        d.nivel,
        d.achados
    ].every(nat) && rec(d.especies) && marcas(d.pagos, 4) && !!w && nat(w.w) && w.w <= periodWeek(s.t) && [
        w.c,
        w.vigor,
        w.vitorias,
        w.dano,
        w.covis
    ].every(nat) && rec(w.especies) && marcas(w.pagos, 4) && marcas(w.invasao, 3) && !!w.loja && Object.entries(w.loja).every(([k, n])=>CACA.loja.some((x)=>x.id === k && nat(n) && n <= x.semana));
}
function validCacadas(w) {
    const c = w.cacadas, nat = (n)=>Number.isSafeInteger(n) && n >= 0, mapa = (o)=>!!o && typeof o === 'object' && Object.entries(o).every(([k, n])=>+k >= 0 && +k < 13 && nat(n));
    if (c === undefined) return true;
    if (!c || typeof c !== 'object') return false;
    if (c.vagas !== undefined && !(c.vagas && Object.entries(c.vagas).every(([k, r])=>/^\d+\.\d+\.[0-3]$/.test(k) && r && nat(r.e) && nat(r.g) && nat(r.ate) && (r.v === undefined || isWholeList(r.v, 4))))) return false;
    if (c.marca !== undefined && !(c.marca && Object.entries(c.marca).every(([k, n])=>CACA_CHEFES.includes(k) && Number.isSafeInteger(n) && n >= -1))) return false;
    return (c.chefes === undefined || Array.isArray(c.chefes) && new Set(c.chefes.map((x)=>x?.id)).size === c.chefes.length && c.chefes.every((x)=>x && CACA_CHEFES.includes(x.e) && nat(x.n) && x.n >= 1 && x.n <= MAX_LEVEL && point(x.p) && (x.prov === undefined || nat(x.prov) && x.prov > 0 && x.prov < PROVINCIAS.length) && nat(x.nasce) && nat(x.vai) && nat(x.total) && nat(x.vida) && x.vida <= x.total && mapa(x.dano) && mapa(x.golpes) && sum(Object.values(x.dano)) === x.total - x.vida)) && (c.historico === undefined || Array.isArray(c.historico) && c.historico.length <= CACA.chefe.historico && c.historico.every((x)=>x && cacaEspecie(x.e) && nat(x.t) && nat(x.total) && mapa(x.dano)));
}
function cacaRepara(s, bk, note) {
    let ok = false;
    try {
        ok = validVigor(s);
    } catch  {}
    if (!ok) {
        s.vigor = {
            n: Math.max(0, Math.min(VIGOR.teto, whole(s.vigor?.n))),
            t: s.t
        };
        if (vigorReserva(s) > s.vigor.n) for (const j of s.jobs)delete j.vigor;
        note('vigor');
    }
    ok = false;
    try {
        ok = validCaca(s);
    } catch  {}
    if (!ok) {
        const velho = {
            t: s.t,
            levels: s.levels,
            caca: bk?.caca
        };
        let bom = false;
        try {
            bom = !!bk?.caca && validCaca(velho);
        } catch  {}
        s.caca = bom ? structuredClone(bk.caca) : {
            ...cacaVazio(s),
            primeiras: Object.fromEntries(CACA_IDS.map((e)=>[
                    e,
                    0
                ]))
        };
        s.caca.dia = {
            ...cacaDiaNovo(s),
            pagos: [
                0,
                1,
                2,
                3
            ],
            achados: CACA.achadosPorDia
        };
        s.caca.semana = {
            ...cacaSemanaNova(s),
            pagos: [
                0,
                1,
                2,
                3
            ],
            invasao: [
                0,
                1,
                2
            ],
            loja: Object.fromEntries(CACA.loja.map((x)=>[
                    x.id,
                    x.semana
                ]))
        };
        note('caçadas');
    }
}
const cityGap = (a, b)=>Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
const seatOf = (b)=>Number.isInteger(b.seat) ? b.seat : seats.findIndex((x)=>same(x, b.base));
function lordOf(b) {
    const i = seatOf(b);
    if (i < 0) return 'Valedouro';
    if (b.human) return i === 0 ? 'Altamar' : 'Jogador ' + (i + 2);
    return rivals[i] + ' · IA';
}
function landForCity(p) {
    if (!inRealm(p) || capitalDistrict(p) || same(p, first) || same(p, starterWood)) return false;
    const t = tile(p);
    return t.k === 8 || t.k === -1 || t.k === 7 && t.name === 'Terreno livre';
}
function cityBlock(w, b, p, mode = 'alvo') {
    const r = RULES.teleporte;
    if (!landForCity(p)) return 'TERRAIN';
    if (same(b.base, p)) return 'INVALID';
    let perto = false;
    for (const g of governors(w)){
        if (g === b) continue;
        if (cityGap(g.base, p) < r.distanciaMinima) return 'OCCUPIED';
        if (allied(b, g)) perto = perto || cityGap(g.base, p) <= r.raioAliado || g.estates.lands.some((d)=>cityGap(d.p, p) <= r.raioAliado);
        else if (g.estates.lands.some((d)=>cityGap(d.p, p) <= r.raioInimigo)) return 'TERRITORY';
    }
    if (regionInfo(p).material === RULES.mapa.regioes.length && b.levels[0] < r.ermosCastelo) return 'REQUIREMENT';
    if (mode === 'alianca' && !perto) return 'NOT_ALLY';
    return '';
}
function teleportBlock(b, mode) {
    const r = RULES.teleporte;
    if (b.jobs.some((j)=>j.p)) return 'MARCHES';
    if (b.moved !== undefined && b.moved + r.esperaMs > b.t) return 'COOLDOWN';
    if (mode === 'inicial' && b.levels[0] > r.inicialCasteloMax) return 'REQUIREMENT';
    if (mode === 'alianca' && !(b.region.clan >= 0)) return 'NOT_ALLY';
    return '';
}
function randomSpot(w, b) {
    const semente = ++b.id;
    for(let n = 0; n < RULES.teleporte.tentativas; n++){
        const p = [
            hash(semente, n, b.t % 1000003) % size,
            hash(n, semente, b.t % 999983 + 1) % size
        ];
        if (!cityBlock(w, b, p, 'aleatorio')) return p;
    }
    return null;
}
function allySpot(w, b) {
    const lider = w.alliances?.list?.[b.region.clan]?.leader;
    const aliados = governors(w).filter((g)=>g !== b && allied(b, g));
    aliados.sort((x, y)=>Number(governors(w).indexOf(y) === lider) - Number(governors(w).indexOf(x) === lider));
    for (const amigo of aliados)for(let r = RULES.teleporte.distanciaMinima; r <= RULES.teleporte.raioAliado; r++)for(let dx = -r; dx <= r; dx++)for(let dy = -r; dy <= r; dy++){
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const p = [
            amigo.base[0] + dx,
            amigo.base[1] + dy
        ];
        if (!cityBlock(w, b, p, 'alianca')) return p;
    }
    return null;
}
function relocateCity(w, b, destino) {
    const antes = b.base.slice(), p = destino.slice();
    for (const g of governors(w)){
        let mexeu = false;
        for (const j of g.jobs.slice()){
            if (g === b || !j.p || j.kind === 'back' || !same(j.p, antes) || j.action === 'capital') continue;
            mexeu = true;
            if (j.kind === 'hold' && j.rallyHost) {
                cancelRally(w, g);
                report(g, j, 'Alvo mudou de lugar · ataque conjunto desfeito');
                continue;
            }
            if (!g.jobs.includes(j)) continue;
            g.jobs.splice(g.jobs.indexOf(j), 1);
            if (j.action === 'wrally') releaseRally(w, g, j.rally);
            const ms = j.kind === 'hold' ? j.duration : Math.max(1, Math.ceil(travelDuration(j) * marchProgress(j, g.t)));
            j.frac = j.kind === 'hold' ? 1 : marchProgress(j, g.t);
            back(g, j, ms);
            report(g, j, j.action === 'send' ? 'Mercado · destino mudou · carga voltando' : j.action === 'assist' ? 'Aliado mudou de lugar · reforço voltando' : 'Alvo mudou de lugar · retorno');
        }
        for (const j of g.jobs){
            if (j.partner && same(j.partner, antes)) {
                j.partner = p.slice();
                mexeu = true;
            }
            if (j.previous === String(antes)) {
                j.previous = String(p);
                mexeu = true;
            }
        }
        if (g.estates.treaty && same(g.estates.treaty.p, antes)) {
            g.estates.treaty.p = p.slice();
            mexeu = true;
        }
        if (g.grudge && same(g.grudge.p, antes)) {
            g.grudge = {
                ...g.grudge,
                p: p.slice()
            };
            mexeu = true;
        }
        if (g.spy && same(g.spy.p, antes)) {
            delete g.spy;
            mexeu = true;
        }
        if (mexeu && g !== b) g.v++;
    }
    for (const o of w.offers || [])if (same(o.p, antes)) o.p = p.slice();
    b.base = p;
    b.moved = b.t;
    inform(b, b.t, 'Cidade transferida', p);
}
function useTeleport(w, s, mode, p) {
    const motivo = teleportBlock(s, mode);
    check(!motivo, motivo);
    const destino = mode === 'aleatorio' ? randomSpot(w, s) : mode === 'alianca' && !p ? allySpot(w, s) : p;
    check(destino, 'OCCUPIED');
    const impede = cityBlock(w, s, destino, mode);
    check(!impede, impede);
    relocateCity(w, s, destino);
}
function validPositions(w) {
    const vistos = new Set();
    return governors(w).every((b, i)=>{
        if (!inRealm(b.base) || capitalDistrict(b.base)) return false;
        if (b.seat !== undefined && b.seat !== i - 1) return false;
        if (b.moved !== undefined && !(Number.isSafeInteger(b.moved) && b.moved >= 0 && b.moved <= b.t)) return false;
        const k = b.base[0] * size + b.base[1];
        if (vistos.has(k)) return false;
        vistos.add(k);
        return true;
    });
}
const ENTITY_SCHEMA = 1;
const ENTITY_FIELDS = {
    city: [
        'base',
        'cityName',
        'levels',
        'agenda',
        'layout',
        'cityLayoutRevision',
        'demolitionPeaks',
        'stock',
        'held',
        'stockCarry',
        'traps',
        'foodCarry'
    ],
    research: [
        'tech',
        'tier',
        'spec',
        'mast'
    ],
    inventory: [
        'inventory',
        'pending',
        'boost',
        'reward'
    ],
    equipment: [
        'gear'
    ],
    army: [
        'army',
        'hurt',
        'dead',
        'trained',
        'healed',
        'strategy'
    ]
};
const KINGDOM_FIELDS = [
    't',
    'start',
    'schema',
    'mapRevision',
    'economyRevision',
    'clockOffset',
    'used',
    'veins',
    'goals',
    'cup',
    'imperialHistory',
    'court',
    'audit',
    'pioneer',
    'cacadas'
];
function toEntities(state) {
    const out = [], usados = new Set();
    const add = (id, type, owner, data)=>{
        let chave = id;
        for(let n = 2; usados.has(chave); n++)chave = id + '~' + n;
        usados.add(chave);
        out.push({
            id: chave,
            type,
            owner,
            data,
            schema: ENTITY_SCHEMA
        });
    };
    const pick = (o, keys)=>{
        const r = {};
        for (const k of keys)if (o[k] !== undefined) r[k] = o[k];
        return r;
    };
    const reino = pick(state, KINGDOM_FIELDS);
    if (state.alliances) reino.alliancesNext = state.alliances.next;
    add('kingdom', 'kingdom', -1, reino);
    for (const a of Object.values(state.alliances?.list || {}))add('alliance:' + a.id, 'alliance', -1, a);
    governors(state).forEach((g, i)=>{
        const donos = new Set(i ? [
            'jobs',
            'mail',
            'estates'
        ] : [
            'bots',
            'jobs',
            'mail',
            'estates'
        ]);
        if (!i) {
            donos.add('alliances');
            for (const k of KINGDOM_FIELDS)donos.add(k);
        }
        for (const [type, keys] of Object.entries(ENTITY_FIELDS)){
            add(type + ':' + i, type, i, pick(g, keys));
            for (const k of keys)donos.add(k);
        }
        const resto = {};
        for (const k of Object.keys(g))if (!donos.has(k) && g[k] !== undefined) resto[k] = g[k];
        add('player:' + i, 'player', i, resto);
        g.jobs.forEach((job, order)=>add((job.p ? 'march' : 'queue') + ':' + i + ':' + job.id, job.p ? 'march' : 'queue', i, {
                order,
                job
            }));
        add('reports:' + i, 'report', i, {
            mail: g.mail
        });
        if (g.estates) {
            const { lands, ...resumo } = g.estates;
            add('estates:' + i, 'estates', i, resumo);
            lands.forEach((land, order)=>add('territory:' + land.p[0] + ',' + land.p[1], 'territory', i, {
                    order,
                    land
                }));
        }
    });
    return structuredClone(out);
}
function fromEntities(list) {
    const porId = new Map(list.map((e)=>[
            e.id,
            e
        ]));
    const reino = structuredClone(porId.get('kingdom')?.data);
    check(!!reino, 'SAVE');
    const governantes = [], filas = [], terras = [];
    for (const e of list){
        if (e.owner < 0) continue;
        const g = governantes[e.owner] ??= {}, d = structuredClone(e.data);
        if (e.type === 'march' || e.type === 'queue') (filas[e.owner] ??= []).push(d);
        else if (e.type === 'territory') (terras[e.owner] ??= []).push(d);
        else if (e.type === 'report') g.mail = d.mail;
        else if (e.type === 'estates') g.estates = {
            ...d,
            lands: []
        };
        else Object.assign(g, d);
    }
    check(governantes.length === 13 && Array.from({
        length: 13
    }, (_, i)=>governantes[i]).every(Boolean), 'SAVE');
    governantes.forEach((g, i)=>{
        g.jobs = (filas[i] || []).sort((a, b)=>a.order - b.order).map((x)=>x.job);
        if (g.estates) g.estates.lands = (terras[i] || []).sort((a, b)=>a.order - b.order).map((x)=>x.land);
    });
    const { alliancesNext, ...campos } = reino;
    const state = {
        ...governantes[0],
        ...campos,
        bots: governantes.slice(1)
    };
    if (alliancesNext !== undefined) {
        state.alliances = {
            next: alliancesNext,
            list: {}
        };
        for (const e of list)if (e.type === 'alliance') state.alliances.list[e.data.id] = structuredClone(e.data);
    }
    return state;
}
function diffEntities(anterior, atual, rev) {
    const changed = [], vistos = new Set();
    for (const e of atual){
        vistos.add(e.id);
        const velho = anterior.get(e.id);
        if (!velho || velho.owner !== e.owner || JSON.stringify(velho.data) !== JSON.stringify(e.data)) changed.push({
            ...e,
            rev
        });
    }
    const removed = [
        ...anterior.keys()
    ].filter((id)=>!vistos.has(id));
    return {
        changed,
        removed
    };
}
function initial(t) {
    return {
        bots: [],
        base: home,
        next: 0,
        start: t,
        human: false,
        schema: 3,
        mapRevision,
        economyRevision: ECONOMY.revision,
        estates: estates(),
        cup: season(t),
        court: courtState(),
        royalRole: -1,
        imperialHistory: [],
        region: district(t),
        v: 0,
        t,
        id: 0,
        r: [
            1500,
            1500,
            600,
            200
        ],
        levels: names.map((_, i)=>+[
                0,
                2,
                4,
                13
            ].includes(i)),
        foodCarry: 0,
        tier: [
            1,
            1,
            1,
            1
        ],
        traps: 0,
        branch: [
            0,
            0,
            0
        ],
        stock: zero(),
        held: names.map(()=>0),
        stockCarry: zero(),
        army: [
            20,
            0,
            0,
            0
        ],
        hurt: zero(),
        dead: zero(),
        trained: 0,
        lordXP: 0,
        lordClaimed: 0,
        healed: 0,
        taken: false,
        won: false,
        returned: false,
        second: false,
        tech: research.map(()=>0),
        jobs: [],
        mail: [],
        ledger: [],
        used: {},
        pending: zero(),
        boost: 4,
        inventory: {},
        audit: [],
        dailyNext: t + day,
        dailyStep: 0,
        activity: activityState(t),
        strategy: strategyState(t),
        reward: 0,
        aid: 0,
        skip: false,
        fav: []
    };
}
function storageAt(l) {
    return l <= 5 ? 2000 + 1000 * l : l <= 10 ? Math.floor(7000 * 1.55 ** (l - 5)) : Math.floor(7000 * 1.55 ** 5 * (1 + (l - 10) / 5) ** 2);
}
function protectedAt(l) {
    return !l ? 0 : l <= 5 ? 2000 + 1000 * l : l <= 10 ? Math.floor(7000 * 1.55 ** (l - 5)) : Math.floor(7000 * 1.55 ** 5 * (1 + (l - 10) / 5) ** 2);
}
const cap = (s)=>1e12, beds = (s)=>Math.floor(slotsOf(3).reduce((a, i)=>a + HOSPITAL_BEDS * (s.levels[i] || 0), 0) * (1 + RULES.maestria.leitosPorNivel * (s.tech?.[14] || 0))), rate10 = (s, i)=>Math.round(baseRate(s, i) * 10 * (1 + modifierSum(s, 'producao'))), rate = (s, i)=>rate10(s, i) / 10;
function produceCap(s, i) {
    return Math.floor(rate(s, i) * BALANCE.hoursStored);
}
const HOURU = 3600000;
function unitRate10(s, i) {
    return unitRate(typeOf(i), s.levels[i] || 0) * 10 * (1 + modifierSum(s, 'producao'));
}
function unitCap(s, i) {
    return Math.floor(HOURU * unitRate10(s, i) * BALANCE.hoursStored / 10);
}
const PRODUCER_SLOTS = [
    0,
    1,
    2,
    3
].map((k)=>names.map((_, i)=>i).filter((i)=>PRODUCES[typeOf(i)] === k));
const SLOT_RATES = names.map((_, i)=>PRODUCES[typeOf(i)] === undefined ? null : Array.from({
        length: MAX_LEVEL + 1
    }, (_, l)=>unitRate(typeOf(i), l) * 10));
function producers(s, k) {
    const a = [];
    for (const i of PRODUCER_SLOTS[k])if (s.levels[i] > 0) a.push(i);
    return a;
}
function balanceHeld(s, de = 0, ate = 4) {
    for(let k = de; k < ate; k++){
        let sum = 0, built = 0;
        for (const i of PRODUCER_SLOTS[k]){
            if (s.levels[i] > 0) {
                sum += s.held[i];
                built++;
            } else s.held[i] = 0;
        }
        const total = s.stock[k];
        if (!built || total === sum) continue;
        const units = producers(s, k);
        if (sum > total) {
            let left = total;
            for (const i of units){
                s.held[i] = Math.floor(s.held[i] * (total / sum));
                left -= s.held[i];
            }
            for (const i of units)if (left > 0 && s.held[i] < unitCap(s, i)) {
                const n = Math.min(left, unitCap(s, i) - s.held[i]);
                s.held[i] += n;
                left -= n;
            }
            continue;
        }
        const room = units.map((i)=>Math.max(0, unitCap(s, i) - s.held[i]));
        let free = 0;
        for (const v of room)free += v;
        const give = Math.min(total - sum, free);
        if (give > 0) {
            let left = give;
            units.forEach((i, n)=>{
                const v = Math.min(left, room[n], Math.floor(give * (room[n] / free)));
                s.held[i] += v;
                room[n] -= v;
                left -= v;
            });
            units.forEach((i, n)=>{
                if (left > 0 && room[n] > 0) {
                    const v = Math.min(left, room[n]);
                    s.held[i] += v;
                    left -= v;
                }
            });
        }
    }
}
const RATE_SCRATCH = [];
function accrueStock(s, end) {
    const fimBonus = s.buffs?.producao || 0, fimVip = s.vip?.ativoAte || 0;
    let corte = fimBonus > s.t ? fimBonus : Infinity;
    if (fimVip > s.t && fimVip < corte) corte = fimVip;
    if (corte < end) {
        accrueStock(s, corte);
        return accrueStock(s, end);
    }
    const elapsed = Math.max(0, end - s.t), inicio = s.start || 0;
    balanceHeld(s);
    const bonus = 1 + modifierSum(s, 'producao');
    const rates = RATE_SCRATCH;
    let consumiu = false;
    for(let k = 0; k < 4; k++){
        const units = PRODUCER_SLOTS[k];
        let gross = 0;
        for(let n = 0; n < units.length; n++){
            const i = units[n], l = s.levels[i], v = l > 0 ? SLOT_RATES[i][l] * bonus : 0;
            rates[n] = v;
            gross += v;
        }
        const net = gross - (k === 1 ? 10 * upkeepPerHour(s) : 0);
        s.stockCarry[k] = 0;
        if (net < 0) {
            const need = Math.floor(elapsed * -net / 10), taken = Math.min(s.stock[k], need), rest = need - taken + (s.foodCarry || 0);
            s.foodCarry = rest % HOURU;
            s.r[1] = Math.max(0, s.r[1] - Math.floor(rest / HOURU));
            s.stock[k] -= taken;
            consumiu = true;
            continue;
        }
        if (!(net > 0)) continue;
        for(let n = 0; n < units.length; n++){
            if (!rates[n]) continue;
            const i = units[n], have = s.held[i], top = Math.floor(HOURU * rates[n] * BALANCE.hoursStored / 10);
            if (have >= top) continue;
            const ritmo = rates[n] * (net / gross) / 10, next = Math.min(top, have + (elapsed ? Math.floor(ritmo * (end - inicio)) - Math.floor(ritmo * (s.t - inicio)) : 0));
            s.held[i] = next;
            s.stock[k] += next - have;
        }
    }
    if (consumiu) balanceHeld(s, 1, 2);
    s.t = end;
    syncActivity(s);
    syncStrategy(s);
}
function lordXPFor(level) {
    let n = Math.max(0, Math.min(LORD_MAX, level) - 1);
    return 50 * n * n + 60 * n;
}
function lordLevel(s) {
    let lo = 1, hi = LORD_MAX;
    while(lo < hi){
        const mid = Math.ceil((lo + hi) / 2);
        if (lordXPFor(mid) <= s.lordXP) lo = mid;
        else hi = mid - 1;
    }
    return lo;
}
function addLordXP(s, n) {
    if (Number.isSafeInteger(n) && n > 0) s.lordXP = Math.min(lordXPFor(LORD_MAX), (s.lordXP || 0) + n);
}
function buildXP(i, l) {
    return i === 0 ? 100 + 40 * l : 40 + 12 * l;
}
function researchXP(l) {
    return 40 + 10 * l;
}
function legacyLordXP(s) {
    let xp = 0;
    for(let i = 0; i < s.levels.length; i++)for(let l = 1; l <= Math.min(MAX_LEVEL, s.levels[i]); l++)if (i || l > 1) xp += buildXP(i, l);
    for (const rank of s.tech)for(let l = 1; l <= Math.min(MAX_LEVEL, rank); l++)xp += researchXP(l);
    return Math.min(lordXPFor(LORD_MAX), xp + Math.min(30000, s.region.wins * 40) + Math.min(20000, s.reward * 40));
}
function lordPrize(level) {
    const n = Math.max(1, Math.floor(level / 5));
    return {
        wood500: n * n,
        food500: n * n,
        stone250: n * n,
        iron125: n * n,
        speed3600: n,
        ...level % 10 === 0 ? {
            shield8: 1
        } : {}
    };
}
function claimLord(s) {
    const level = (s.lordClaimed + 1) * 5;
    check(level <= lordLevel(s) && level <= LORD_MAX, 'REQUIREMENT');
    const prize = lordPrize(level);
    for (const [id, n] of Object.entries(prize))check(itemCount(s, id) + n <= itemLimit, 'ITEM_LIMIT');
    for (const [id, n] of Object.entries(prize))modifyItem(s, id, n);
    s.lordClaimed++;
}
function economyBonus(n) {
    return ECONOMY.researchEconomyEarly * Math.min(10, n) + ECONOMY.researchEconomyLate * Math.max(0, n - 10);
}
function armyCapacity(s) {
    const l = s.levels[0];
    return ECONOMY.armyBase + ECONOMY.armyCastleLinear * l + ECONOMY.armyCastleSquare * l * l + ECONOMY.armySchool * sum(schools.map((i)=>s.levels[i])) + ECONOMY.armyAssembly * s.levels[15];
}
function armyCommitted(s) {
    return sum(s.army) + sum(s.hurt) + s.region.loan + sum(s.jobs.filter((j)=>j.p || j.kind === 'train' || j.kind === 'heal').flatMap((j)=>[
            ...j.a || [],
            ...j.wounds || []
        ]));
}
function armySpace(s) {
    return Math.max(0, armyCapacity(s) - armyCommitted(s));
}
function healCost(s, n) {
    const c = [
        0,
        0,
        0,
        0
    ];
    let rest = n;
    s.hurt.forEach((v, u)=>{
        const q = Math.min(v, rest);
        rest -= q;
        if (q) payable(s, TRAIN_COST[u]).forEach((x, k)=>c[k] += x * q * tierPrice(tierOf(s, u)) * RULES.tropa.curaFracao);
    });
    return c.map((v)=>Math.max(0, Math.ceil(v - 1e-9)));
}
function healMax(s) {
    let lo = 0, hi = sum(s.hurt);
    if (!hi || healCost(s, hi).every((v, k)=>v <= s.r[k])) return hi;
    hi--;
    while(lo < hi){
        const m = Math.ceil((lo + hi) / 2);
        if (healCost(s, m).every((v, k)=>v <= s.r[k])) lo = m;
        else hi = m - 1;
    }
    return lo;
}
function healPlan(n, s) {
    return {
        cost: s ? healCost(s, n) : [
            0,
            n * 4,
            0,
            0
        ],
        sec: s ? Math.ceil(n * 2 * studyFactor(s, 'heal')) : n * 2
    };
}
function stockFullHours(s, i) {
    const r = rate(s, i);
    return r > 0 ? Math.max(0, (produceCap(s, i) - s.stock[i] / 3600000) / r) : Infinity;
}
function funding(s, c) {
    const missing = c.map((v, k)=>Math.max(0, v - s.r[k]));
    const available = c.map((v, k)=>Math.floor(s.stock[k] / 3600000) + s.pending[k]);
    const remaining = missing.map((v, k)=>Math.max(0, v - available[k]));
    const hours = c.map((v, k)=>remaining[k] > 0 ? rate(s, k) > 0 ? remaining[k] / rate(s, k) : Infinity : 0);
    return {
        missing,
        available,
        remaining,
        hours,
        eta: Math.max(...hours)
    };
}
function nextInvestment(s, target = 0) {
    const seen = new Set(), visit = (i)=>{
        if (seen.has(i) || s.levels[i] >= MAX_LEVEL) return null;
        seen.add(i);
        const d = plan(s, i);
        if (s.jobs.some((j)=>j.kind === 'build' && j.i === i)) return {
            i,
            d,
            inProgress: true
        };
        for (const [b, n] of d.req)if (s.levels[b] < n) {
            const x = visit(b);
            if (x) return x;
        }
        return {
            i,
            d,
            inProgress: false
        };
    };
    return visit(target);
}
function aidPlan(s) {
    const l = s.levels[0], scale = 1 + Math.floor(Math.max(0, l - 5) / 5);
    return [
        150,
        200,
        90,
        20
    ].map((v, k)=>{
        const grant = v * scale;
        return Math.max(0, Math.min(grant, grant * 2 - s.r[k] - Math.floor(s.stock[k] / 3600000) - s.pending[k]));
    });
}
function aidTroops(s) {
    return (!s.pioneer || s.levels[2]) && !armyCommitted(s) ? Math.min(10, armySpace(s)) : 0;
}
function buildLimit(s) {
    return s.levels[0] >= 20 ? 3 : s.levels[0] >= 10 ? 2 : 1;
}
function freeBuildQueue(s) {
    return [
        'build',
        'build2',
        'build3'
    ].slice(0, buildLimit(s)).find((q)=>!s.jobs.some((j)=>j.q === q));
}
function demolitionBlock(s, i, finishing = false) {
    if (!Number.isInteger(i) || i <= 0 || i >= names.length || !s.levels[i]) return 'Construção protegida ou inexistente.';
    if (s.levels[0] < 3) return 'Disponível a partir do Castelo nível 3.';
    const l = s.levels[i], target = l - 1;
    if (!target && [
        1,
        4,
        5,
        6,
        7,
        12,
        13
    ].includes(i)) return 'O último nível é necessário para a economia ou defesa.';
    if (!finishing && s.jobs.some((j)=>j.kind === 'build' && j.i === i)) return 'Já existe uma obra neste edifício.';
    if (!finishing && !freeBuildQueue(s)) return 'Todas as filas de obra estão ocupadas.';
    if (i === 3 && s.jobs.some((j)=>j.kind === 'heal') || i === 8 && s.jobs.some((j)=>j.kind === 'tech') || schools.includes(i) && s.jobs.some((j)=>j.kind === 'train' && schools[j.i] === i)) return 'Conclua a atividade deste edifício primeiro.';
    const shadow = {
        ...s,
        levels: s.levels.slice()
    };
    shadow.levels[i] = target;
    if (s.tech.some((n, k)=>n > researchLimit(shadow, k))) return 'Este nível é necessário para manter as pesquisas.';
    if (armyCapacity(shadow) < armyCapacity(s) && armyCommitted(s) > armyCapacity(shadow)) return 'O exército excederia a nova capacidade.';
    if (i === 3 && beds(shadow) < sum(s.hurt) + s.region.reserved + sum(s.jobs.flatMap((j)=>j.wounds || (j.kind === 'heal' ? j.a : [])))) return 'Não há leitos suficientes.';
    if (i === 14 && s.estates.lands.length > territoryLimit(shadow)) return 'O limite de territórios seria excedido.';
    if (i === 12 && s.region.breach > 100 * target) return 'Repare o muro antes de reduzir seu nível.';
    for(let k = 0; k < names.length; k++){
        if (k === i) continue;
        const l0 = s.levels[k], pending = s.jobs.some((j)=>j.kind === 'build' && !j.demolition && j.i === k);
        if (!l0 && !pending) continue;
        for (const n of [
            ...new Set([
                ...l0 > (k === 0 ? 1 : 0) ? [
                    l0 - 1
                ] : [],
                ...pending ? [
                    l0
                ] : []
            ])
        ]){
            const before = {
                ...s,
                levels: s.levels.slice()
            }, after = {
                ...shadow,
                levels: shadow.levels.slice()
            };
            before.levels[k] = after.levels[k] = n;
            const old = plan(before, k).req.find(([b])=>b === i)?.[1] || 0;
            const req = plan(after, k).req.find(([b])=>b === i)?.[1] || 0;
            if (req > old) return names[k] + ' depende deste nível.';
        }
    }
    return '';
}
function demolitionPlan(s, i) {
    if (!Number.isInteger(i) || i <= 0 || i >= names.length || !s.levels[i]) return {
        sec: 0,
        target: 0
    };
    const preview = {
        ...s,
        levels: s.levels.slice()
    };
    preview.levels[i]--;
    return {
        target: preview.levels[i],
        sec: Math.max(15, Math.min(14400, Math.ceil(plan(preview, i).sec * .12)))
    };
}
function trainingLimit(s, u) {
    return Math.max(Math.min(1000, 100 + Math.max(0, s.levels[schools[u]] - 5) * 25), Math.floor(armyCapacity(s) * RULES.tropa.loteParcela)) + tentBonus(s)[0];
}
function marchLimit(s) {
    return Math.min(3, 1 + s.tech[0]);
}
function doctrineBonus(n) {
    return .05 * Math.min(10, n) + .025 * Math.max(0, n - 10);
}
function logisticsExtra(n) {
    return Math.max(0, n - 2);
}
function castleRank(l) {
    return l <= 10 ? 'Fundação' : l <= 20 ? 'Expansão' : l <= 30 ? 'Domínio' : 'Soberania ' + (l - 30);
}
function talentLimit(s) {
    return Math.min(TALENT_MAX, 4 + Math.floor(Math.max(0, s.levels[0] - 5) / 2));
}
function talentXP(rank) {
    return rank <= 4 ? 20 * rank : 80 + 30 * (rank - 4) * (rank - 3) / 2;
}
function collectable(s, i) {
    return Math.max(0, Math.min(Math.floor(s.stock[i] / 3600000), cap(s) - s.r[i]));
}
function collectableUnit(s, i) {
    const k = PRODUCES[typeOf(i)];
    return k === undefined ? 0 : Math.max(0, Math.min(Math.floor(s.held[i] / 3600000), collectable(s, k)));
}
function compactHistory(s) {
    s.mail = s.mail.slice(0, 200);
    s.ledger = s.ledger.slice(-300);
}
function quest(s) {
    if (s.pioneer) return chapter(s);
    return [
        s.levels[1],
        s.taken,
        s.levels[0] >= 2,
        s.trained >= 10,
        s.won,
        s.returned,
        s.levels[3],
        s.healed || s.returned && !sum(s.hurt) && !s.jobs.some((j)=>j.kind === 'heal'),
        s.second
    ].findIndex((x)=>!x);
}
function lateCastleNeeds(n) {
    if (n < 10) return [
        [
            12,
            n
        ],
        [
            4,
            n
        ],
        ...[
            [
                [
                    8,
                    4
                ],
                [
                    1,
                    4
                ]
            ],
            [
                [
                    3,
                    4
                ],
                [
                    5,
                    5
                ]
            ],
            [
                [
                    8,
                    6
                ],
                [
                    6,
                    6
                ]
            ],
            [
                [
                    2,
                    7
                ],
                [
                    7,
                    7
                ]
            ],
            [
                [
                    8,
                    8
                ],
                [
                    11,
                    7
                ]
            ]
        ][n - 5] || []
    ];
    const groups = [
        [
            1,
            5
        ],
        [
            6,
            7
        ],
        [
            2,
            3
        ],
        [
            9,
            10
        ],
        [
            8,
            11,
            13,
            14,
            15
        ]
    ];
    const req = [
        [
            12,
            n
        ],
        [
            4,
            n
        ],
        ...groups[(n - 10) % 5].map((i)=>[
                i,
                n - 1
            ])
    ];
    if (n % 5 === 0) req.push([
        8,
        n - 1
    ], [
        1,
        n - 2
    ], [
        5,
        n - 2
    ], [
        6,
        n - 2
    ], [
        7,
        n - 2
    ]);
    return [
        ...new Map(req.map(([i, l])=>[
                i,
                [
                    i,
                    Math.max(l, ...req.filter((x)=>x[0] === i).map((x)=>x[1]))
                ]
            ])).values()
    ];
}
function lateFactor(n) {
    return (1 + (n - 9) / 5) ** 2;
}
function plan(s, i) {
    const n = s.levels[i];
    if (n >= MAX_LEVEL) return {
        cost: zero(),
        sec: 0,
        req: []
    };
    const type = typeOf(i), d = levelCost(type, n + 1);
    const req = typeRequirements(type, n + 1).filter(([k, l])=>bestLevel(s, k) < l);
    const trava = castleLock(s, i);
    if (trava) {
        const k = req.findIndex((x)=>x[0] === 0);
        if (k < 0) req.unshift([
            0,
            trava
        ]);
        else req[k] = [
            0,
            Math.max(trava, req[k][1])
        ];
    }
    return {
        cost: d.cost,
        sec: royalTime(s, 'build', d.sec),
        req
    };
}
function payable(s, c) {
    c = c.slice();
    for (const [k, t] of [
        [
            2,
            6
        ],
        [
            3,
            7
        ]
    ])if (!bestLevel(s, t)) {
        c[0] += c[k];
        c[k] = 0;
    }
    return c;
}
function researchLimit(s, i) {
    if (i >= 10) {
        const req = RULES.maestria.requisitos[i - 10];
        return s.levels[8] < req ? 0 : Math.min(10, s.levels[8] - req + 1);
    }
    if (i >= 3) return Math.min(10, Math.floor(s.levels[8] / (i === 5 ? 3 : 2)));
    return i === 0 ? s.levels[8] >= 5 ? 2 + Math.floor(Math.max(0, s.levels[8] - 10) / 5) : Math.min(1, s.levels[8]) : s.levels[8];
}
function techPlan(s, i) {
    const rank = s.tech[i];
    if (i >= 10) {
        const m = RULES.maestria, f = m.crescimento ** rank;
        return {
            cost: payable(s, m.custoBase.map((v)=>Math.round(v * f))),
            sec: royalTime(s, 'tech', m.tempoBase + m.tempoPasso * rank),
            storage: 0
        };
    }
    if (!s.pioneer && rank < 10) return {
        cost: payable(s, [
            90,
            100,
            40,
            10
        ]),
        storage: 0,
        sec: royalTime(s, 'tech', 24)
    };
    const factor = rank < 10 ? 1.45 ** rank : 1.45 ** 9 * lateFactor(rank);
    const sec = rank < 10 ? [
        600,
        1800,
        5400,
        10800,
        21600,
        43200,
        64800,
        86400,
        108000,
        129600
    ][rank] : 129600 + (rank - 9) * 10800;
    return {
        cost: payable(s, [
            90,
            100,
            40,
            10
        ].map((v)=>Math.round(v * factor))),
        sec: royalTime(s, 'tech', sec),
        storage: 0
    };
}
function rallyDelay(s) {
    return Math.max(3, 15 - 2 * s.levels[15]);
}
const TRAIN_COST = [
    [
        5,
        10,
        0,
        0
    ],
    [
        8,
        9,
        0,
        1
    ],
    [
        9,
        14,
        0,
        3
    ],
    [
        14,
        10,
        4,
        5
    ]
];
function train(s, u, n) {
    return {
        cost: payable(s, TRAIN_COST[u]).map((v)=>Math.round(v * n * tierPrice(tierOf(s, u)))),
        sec: royalTime(s, 'train', Math.ceil(n * (2 + u) * tierPrice(tierOf(s, u)) * (1 + Math.max(0, s.levels[0] - 5) * .5) / ((1 + .2 * (s.levels[schools[u]] - 1)) * (1 + tentBonus(s)[1]))))
    };
}
function check(ok, code = 'INVALID') {
    if (!ok) throw Error(code);
}
let flowWatcher = null;
function watchFlows(f) {
    flowWatcher = f;
}
function book(s, d, cause) {
    s.r = s.r.map((v, i)=>v + d[i]);
    s.ledger.push({
        t: s.t,
        d,
        cause
    });
    if (flowWatcher) flowWatcher(d, cause);
}
function credit(s, d, cause) {
    let a = d.map((v, i)=>Math.min(v, cap(s) - s.r[i]));
    book(s, a, cause);
    a.forEach((v, i)=>s.pending[i] += d[i] - v);
}
function guard(p) {
    let a = tile(p);
    return same(p, first) ? [
        8,
        0,
        0,
        0
    ] : [
        10 * a.l,
        2 * a.l,
        a.l - 1,
        0
    ];
}
function distance(p, base = home) {
    return Math.hypot(p[0] - base[0], p[1] - base[1]);
}
const loadArmy = (a)=>sum(a.map((n, i)=>n * stats[i][4]));
function report(s, j, title) {
    s.mail.unshift({
        title,
        t: s.t,
        ...structuredClone(j)
    });
}
function back(s, j, ms) {
    j.kind = 'back';
    delete j.motionAt;
    delete j.motionFraction;
    delete j.travelDuration;
    j.start = s.t;
    j.end = s.t + ms;
    s.jobs.push(j);
}
function finish(s, j, w = s) {
    const obra = j.kind === 'build';
    concluir(s, j, w);
    if (obra) agendaAvanca(s);
}
function concluir(s, j, w) {
    let { i, kind, a, p } = j;
    if (kind === 'build' && j.demolition) {
        if (s.levels[i] !== j.from || demolitionBlock(s, i, true)) {
            book(s, zero(), 'Demolição interrompida · ' + names[i]);
            return;
        }
        if (!s.demolitionPeaks) s.demolitionPeaks = names.map(()=>0);
        s.demolitionPeaks[i] = Math.max(s.demolitionPeaks[i], s.levels[i]);
        s.levels[i]--;
        if (s.layout && !s.levels[i]) releaseLot(s, i);
        book(s, zero(), 'Demolição concluída · ' + names[i]);
        return;
    }
    if (kind === 'build') {
        const rebuilt = (s.demolitionPeaks?.[i] || 0) >= s.levels[i] + 1;
        if (!rebuilt && i === 1 && !s.levels[1]) s.stock[0] += 60 * 3600000;
        if (!rebuilt && s.pioneer && !s.levels[i] && i === 5) s.stock[1] += RULES.historia.comidaPrimeiraFazenda * 3600000;
        s.levels[i]++;
        if (!rebuilt) {
            addLordXP(s, buildXP(i, s.levels[i]));
            recordActivity(s, 1, 1);
            bump(s, 'obras', 1);
        }
    }
    if (kind === 'tech') {
        s.tech[i]++;
        addLordXP(s, researchXP(s.tech[i]));
        recordActivity(s, 3, 1);
        bump(s, 'pesquisa', 1);
    }
    if (kind === 'trap') s.traps += j.n;
    if (kind === 'forge') {
        finishForge(s, j);
        return;
    }
    if (kind === 'train' || kind === 'heal') {
        a.forEach((n, k)=>s.army[k] += n);
        bump(s, kind === 'train' ? 'treino' : 'cura', sum(a));
        if (kind === 'train') {
            s.trained += a[0];
            recordActivity(s, 2, sum(a));
        } else {
            s.healed += sum(a);
            recordActivity(s, 2, sum(a));
        }
    }
    if (kind === 'hold') {
        if (j.rallyHost) {
            launchRally(w, s, j);
            s.jobs.push(j);
            return;
        }
        delete j.capital;
        if (j.action === 'gather') fecharColeta(w, s, j, sum(j.loot));
        back(s, j, j.duration);
        if (j.action === 'gather') report(s, j, 'Coleta realizada');
        return;
    }
    if (kind === 'out') {
        if (j.action === 'send') {
            deliverTrade(w, s, j);
            return;
        }
        if (j.action === 'wrally') {
            if (j.alvo) chefeResolveConjunto(w, s, j);
            else resolveRally(w, s, j);
            return;
        }
        if (j.action === 'cacar') {
            cacadaChega(w, s, j);
            return;
        }
        if (j.action === 'capital') {
            contest(w, s, j, j.rally ? rallyMembers(w, s, j.rally) : []);
            return;
        }
        if (town(w, p)) {
            cityArrival(w, s, j);
            return;
        }
        if (tile(p).k === 6) {
            j.original = a.slice();
            j.loot = zero();
            j.wounds = zero();
            j.loss = zero();
            back(s, j, travelDuration(j));
            report(s, j, 'Distrito imperial · retirada segura');
            return;
        }
        if (tile(p).k < 4 && (j.action === 'attack' || j.action === 'scout' && pontoOcupado(w, p))) {
            disputaPonto(w, s, j);
            return;
        }
        let special = same(p, first), target = tile(p), title = 'Exploração concluída', ms = travelDuration(j);
        j.loot = zero();
        j.wounds = zero();
        j.loss = zero();
        j.original = a.slice();
        j.guard = target.k === 5 ? fortGuard(w, p) : challengeGuard(p, j.challenge || 0);
        if (special && s.human && !s.won && j.action === 'attack') delete w.used[String(p)];
        if (target.k === 5 && j.action !== 'scout' && (protectedFort(w, s, p) || j.previous !== undefined && j.previous !== String(owner(w, p)?.base || ''))) title = 'Bandeira alterada · retirada';
        else if (target.k < 4 && j.action === 'gather' && pontoOcupado(w, p)) title = 'Ponto ocupado · retorno';
        else if (target.k > 3 && w.used[String(p)] > s.t && j.action !== 'scout') title = 'Local já ocupado ou esgotado';
        else if (j.action === 'rally') title = jointFight(w, s, j);
        else if (j.action === 'attack') {
            let bonus = attackSkill(s, j), wall = target.k === 5 ? 5 : 0;
            let result = fight(a, j.guard, bonus, wall, 0, j.formation || 0, 0, combatKit(s));
            j.battle = {
                ...result,
                bonus,
                wall,
                rules: 1
            };
            title = result.win ? 'Vitória' : 'Derrota';
            let space = freeBeds(s);
            a.forEach((n, k)=>{
                let lost = n - result.left[k], w = special ? lost : Math.min(space, Math.ceil(0.75 * lost));
                space -= w;
                j.wounds[k] = w;
                j.loss[k] = lost - w;
                s.dead[k] += lost - w;
            });
            j.a = result.left;
            if (result.win) {
                if (special) s.won = true;
                let room = cargo(s, j);
                j.loot = (j.challenge ? challengeLoot(j.challenge) : [
                    130,
                    80,
                    45,
                    15
                ].map((v)=>v * target.l)).map((v)=>{
                    let n = Math.min(v, room);
                    room -= n;
                    return n;
                });
                w.used[String(p)] = s.t + (j.challenge ? challengeCooldown(j.challenge) : 300000);
            }
        } else if (j.action === 'gather') {
            if (iniciarColeta(w, s, j, ms)) return;
            title = 'Ponto esgotado · retorno';
        }
        if (target.k === 5 && j.battle?.win) {
            const anexou = annex(w, s, j);
            if (anexou) registrarConquista(s, p);
            title = anexou ? 'Fortaleza conquistada' : 'Vitória · limite de territórios';
        }
        if ((target.k === 4 || target.k === 5) && j.action !== 'scout' && j.battle?.win && !special) {
            const achado = claimSite(s, p);
            if (achado) j.found = achado;
        }
        back(s, j, ms);
        report(s, j, title);
    } else if (kind === 'back') {
        j.a.forEach((n, k)=>{
            s.army[k] += n;
            s.hurt[k] += j.wounds?.[k] || 0;
        });
        if (j.partner) restorePartner(w, j);
        if (j.load) credit(s, j.load, 'Mercado · devolução');
        if (j.action === 'gather') bump(s, 'coleta', sum(j.loot || zero()));
        if (j.alvo && j.gasto) s.region.xp[officers.indexOf(j.q)] = Math.min(Number.MAX_SAFE_INTEGER, s.region.xp[officers.indexOf(j.q)] + Math.round(j.gasto * CACA.xpComandantePorVigor * (j.battle?.win ? 1 : .5)));
        else if (j.battle || sum(j.loot || zero())) s.region.xp[officers.indexOf(j.q)] = Math.min(Number.MAX_SAFE_INTEGER, s.region.xp[officers.indexOf(j.q)] + (j.battle?.win ? 10 : 5));
        if (j.loot) credit(s, j.loot, 'Retorno');
        if (j.frac === undefined && (j.guard || j.battle || sum(j.loot || zero())) && j.action !== 'assist') {
            recordActivity(s, 4, 1);
            if (j.battle?.win || j.venceu) recordActivity(s, 5, 1);
            if (j.action === 'gather' && sum(j.loot || zero())) recordActivity(s, 7, sum(j.loot));
        }
        if (j.battle?.win && !j.alvo && itemCount(s, 'xp20') < itemLimit) modifyItem(s, 'xp20', 1);
        challengeReward(s, j);
        if (same(p, first) && j.battle?.win) s.returned = true;
        if (!j.alvo) report(s, j, 'Retorno à cidade');
    }
}
function advance(s, t, w = s) {
    const tick = (end)=>{
        accrueStock(s, end);
    };
    if (t < s.t) return;
    const order = [
        'build',
        'tech',
        'train',
        'heal',
        'trap',
        'forge',
        'back',
        'hold',
        'out'
    ];
    s.jobs.sort((a, b)=>a.end - b.end || order.indexOf(a.kind) - order.indexOf(b.kind) || a.id - b.id);
    while(s.jobs.length && s.jobs[0].end <= t){
        let j = s.jobs.shift();
        tick(j.end);
        finish(s, j, w);
        s.v++;
        s.jobs.sort((a, b)=>a.end - b.end || order.indexOf(a.kind) - order.indexOf(b.kind) || a.id - b.id);
    }
    tick(t);
}
function act(s, type, payload, w = s) {
    check(payload && typeof payload === 'object', 'INVALID');
    let { i, n, a, p, action, confirm, officer, lot, item, formation = 0, challenge = 0, post = 0 } = payload;
    check(i === undefined || Number.isSafeInteger(i));
    if (p !== undefined) check(Array.isArray(p) && p.length === 2 && p.every((k)=>Number.isInteger(k) && k >= 0 && k < size));
    if (type === 'march') check(Array.isArray(a) && Array.isArray(p));
    if ([
        'build',
        'tech',
        'train',
        'talent',
        'promote',
        'specialize'
    ].includes(type)) check(i >= 0 && i < ({
        build: names.length,
        tech: research.length,
        train: 4,
        promote: 4,
        specialize: 3,
        talent: 3
    })[type]);
    const busy = (q)=>s.jobs.some((j)=>j.q === q);
    function add(kind, q, { cost, sec }, extra = {}) {
        check(!busy(q), 'QUEUE_BUSY');
        check(cost.every((v, k)=>s.r[k] >= v), 'INSUFFICIENT_RESOURCES');
        book(s, cost.map((v)=>-v), kind);
        s.jobs.push({
            kind,
            q,
            i,
            cost,
            id: ++s.id,
            start: s.t,
            end: s.t + 1000 * sec,
            ...extra
        });
    }
    switch(type){
        case 'formation':
            check(validFormation(i), 'INVALID');
            s.strategy.formation = i;
            break;
        case 'send':
        case 'troca':
        case 'rallyStart':
        case 'rallyJoin':
        case 'rallyCancel':
        case 'rallyLeave':
        case 'contract':
        case 'wish':
        case 'wishPaid':
            structureOrder(w, s, type, payload);
            break;
        case 'equip':
        case 'unequip':
        case 'forge':
        case 'enhance':
        case 'salvage':
        case 'combine':
            equipmentOrder(s, type, payload, w);
            break;
        case 'allianceBuy':
            buyAlliance(s, i, n);
            break;
        case 'royalAppoint':
            royalOrder(w, s, i, p, n);
            break;
        case 'capitalWithdraw':
            withdrawCapital(w, s);
            break;
        case 'useItem':
            applyItem(s, item, n, i, w, p);
            break;
        case 'claimLord':
            claimLord(s);
            break;
        case 'claimDaily':
        case 'claimWeekly':
            claimActivity(s, type === 'claimWeekly', i);
            break;
        case 'dailyItem':
            check(s.t >= s.dailyNext, 'REQUIREMENT');
            modifyItem(s, dailyItems[s.dailyStep % dailyItems.length], 1);
            s.dailyNext = s.t + day;
            s.dailyStep = (s.dailyStep + 1) % dailyItems.length;
            break;
        case 'tax':
        case 'fortify':
        case 'supply':
        case 'pact':
        case 'offer':
            frontierOrder(w, s, type, i, p, n);
            break;
        case 'signup':
            signup(w, s);
            break;
        case 'join':
        case 'allyCreate':
        case 'allyRequest':
        case 'allyWithdraw':
        case 'allyLeave':
        case 'allyAccept':
        case 'allyReject':
        case 'allyInvite':
        case 'allyAnswer':
        case 'allyKick':
        case 'allyRole':
        case 'allyTransfer':
        case 'allyOpen':
        case 'allyDiplomacy':
            allianceOrder(w, s, type, payload);
            break;
        case 'talent':
        case 'repair':
        case 'support':
        case 'give':
        case 'help':
            regionOrder(s, type, i, w);
            if ([
                'give',
                'help',
                'support'
            ].includes(type)) recordActivity(s, 6, 1);
            break;
        case 'agenda':
        case 'agendaCancelar':
            agendaOrder(s, type, payload);
            break;
        case 'demolish':
            {
                check(confirm === true && n === s.levels[i], 'DEMOLITION_CONFIRM');
                check(!demolitionBlock(s, i), 'DEMOLITION_BLOCKED');
                const d = demolitionPlan(s, i);
                add('build', freeBuildQueue(s), {
                    cost: zero(),
                    sec: d.sec
                }, {
                    demolition: true,
                    from: s.levels[i]
                });
                break;
            }
        case 'build':
            {
                check(Number.isInteger(i), 'INVALID');
                let d = plan(s, i);
                check(s.levels[i] < MAX_LEVEL && !d.req.length, 'REQUIREMENT');
                const q = freeBuildQueue(s);
                check(q && !s.jobs.some((j)=>j.kind === 'build' && j.i === i), 'QUEUE_BUSY');
                if (!s.levels[i]) check(s.layout ? placeFit(s, i, lot) : i === 0 || i === 12 || lotRoom(s, i).cabe, 'PARCEL');
                add(type, q, d);
                if (s.layout && !s.levels[i]) s.layout[i] = lot;
                break;
            }
        case 'relocate':
            {
                check(s.layout && Number.isInteger(i) && i !== 0 && i !== 12 && s.levels[i] && !s.jobs.some((j)=>j.kind === 'build' && j.i === i), 'REQUIREMENT');
                check(placeFit(s, i, lot), 'PARCEL');
                s.layout[i] = lot;
                break;
            }
        case 'train':
            {
                check(s.levels[schools[i]] && Number.isInteger(n) && n > 0 && n <= trainingLimit(s, i));
                check(n <= armySpace(s), 'ARMY_CAPACITY');
                let troops = zero();
                troops[i] = n;
                add(type, type + i, train(s, i, n), {
                    a: troops
                });
                break;
            }
        case 'tech':
            {
                check(s.tech[i] < researchLimit(s, i) && !researchMissing(s, i).length, 'REQUIREMENT');
                const d = techPlan(s, i);
                add(type, type, d);
                break;
            }
        case 'trap':
            {
                check(s.levels[12] && Number.isSafeInteger(n) && n > 0 && n <= trapCapacity(s) - s.traps, 'REQUIREMENT');
                add('trap', 'trap', trapPlan(s, n), {
                    n
                });
                break;
            }
        case 'heal':
            {
                check(s.levels[3] && sum(s.hurt), 'REQUIREMENT');
                const qty = n === undefined ? healMax(s) : n;
                check(Number.isSafeInteger(qty) && qty > 0 && qty <= sum(s.hurt), 'REQUIREMENT');
                check(qty <= healMax(s), 'INSUFFICIENT_RESOURCES');
                let rest = qty;
                const treated = s.hurt.map((v)=>{
                    const take = Math.min(v, rest);
                    rest -= take;
                    return take;
                });
                add(type, type, healPlan(qty, s), {
                    a: treated
                });
                s.hurt = s.hurt.map((v, k)=>v - treated[k]);
                break;
            }
        case 'finish':
            {
                const j = s.jobs.find((m)=>m.id === i);
                check(freeFinish(s, j), 'REQUIREMENT');
                j.end = s.t;
                break;
            }
        case 'goal':
            {
                check(Number.isInteger(i) && i >= 0 && i < GOALS.length);
                const m = goalState(s, i);
                check(m.pronta, 'REQUIREMENT');
                s.goals = GOALS.map((_, k)=>s.goals?.[k] || 0);
                s.goals[i]++;
                s.inventory = {
                    ...s.inventory,
                    [m.item]: Math.min(itemLimit, (s.inventory?.[m.item] || 0) + m.qtd)
                };
                credit(s, m.recursos, 'Meta do reino');
                break;
            }
        case 'promote':
            {
                const d = promotionPlan(s, i);
                check(n === d.tier, 'STALE_VERSION');
                check(!d.block, 'REQUIREMENT');
                check(d.cost.every((v, k)=>s.r[k] >= v), 'INSUFFICIENT_RESOURCES');
                book(s, d.cost.map((v)=>-v), 'Promoção de tropas');
                s.tier[i] = d.next;
                break;
            }
        case 'specialize':
            {
                const d = branchPlan(s, i, n);
                check(!d.block, 'REQUIREMENT');
                check(d.cost.every((v, k)=>s.r[k] >= v), 'INSUFFICIENT_RESOURCES');
                book(s, d.cost.map((v)=>-v), 'Especialização de tropas');
                s.branch[i] = n;
                break;
            }
        case 'collectUnit':
            {
                check(Number.isInteger(i) && i >= 0 && i < names.length && s.levels[i] > 0 && PRODUCES[typeOf(i)] !== undefined, 'INVALID');
                balanceHeld(s);
                const k = PRODUCES[typeOf(i)], v = collectableUnit(s, i);
                check(v > 0, 'EMPTY');
                const gain = zero();
                gain[k] = v;
                book(s, gain, 'Coleta');
                recordActivity(s, 0, v);
                if (k === 0) s.taken = true;
                s.held[i] -= v * 3600000;
                s.stock[k] -= v * 3600000;
                break;
            }
        case 'collect':
            {
                check(i === undefined || Number.isInteger(i) && i >= 0 && i < 4);
                let d = s.stock.map((v, k)=>i === undefined || i === k ? collectable(s, k) : 0);
                check(sum(d), 'EMPTY');
                book(s, d, 'Coleta');
                recordActivity(s, 0, sum(d));
                if (d[0]) s.taken = true;
                d.forEach((v, k)=>s.stock[k] -= v * 3600000);
                balanceHeld(s);
                break;
            }
        case 'cancel':
        case 'boost':
        case 'recall':
            {
                let j = s.jobs.find((m)=>m.id === i);
                const harvesting = j?.kind === 'hold' && j.action === 'gather';
                const assisting = j?.kind === 'hold' && j.action === 'assist';
                check(j && j.kind !== 'back' && (j.kind !== 'hold' || (harvesting || assisting) && type === 'recall'));
                if (type === 'boost') {
                    applyItem(s, 'speed30', 1, j.id, w);
                    break;
                }
                check(type === 'recall' === (j.kind === 'out' || harvesting || assisting));
                s.jobs.splice(s.jobs.indexOf(j), 1);
                if (j.action === 'wrally' || j.action === 'capital' && j.kind === 'out' && j.rally) releaseRally(w, s, j.rally);
                if (s.layout && j.kind === 'build' && !s.levels[j.i]) releaseLot(s, j.i);
                if (type === 'recall') {
                    if (assisting) {
                        back(s, j, j.duration);
                        report(s, j, 'Reforço recolhido · retorno');
                        break;
                    }
                    if (harvesting) {
                        fecharColeta(w, s, j, sum(gatheredSoFar(j, s.t)));
                        back(s, j, j.duration);
                        report(s, j, 'Coleta parcial · retorno');
                        break;
                    }
                    let frac = marchProgress(j, s.t), dt = Math.ceil(travelDuration(j) * frac);
                    j.frac = frac;
                    back(s, j, Math.max(1, dt));
                    report(s, j, 'Retirada');
                    if (j.action === 'capital') cupEvent(w, 'recall', position(w, s));
                } else {
                    credit(s, j.cost.map((v)=>Math.floor(v * ECONOMY.refundRate)), 'Cancelamento');
                    if (j.kind === 'heal') j.a.forEach((v, k)=>s.hurt[k] += v);
                    if (j.kind === 'forge') modifyItem(s, j.mats.id, j.mats.n);
                }
                if (j.kind === 'build' && j.i === 13 && !s.levels[13]) ensureBeacon(s);
                if (j.kind === 'build') agendaAvanca(s);
                break;
            }
        case 'march':
        case 'fav':
            {
                check(Array.isArray(p) && p.length === 2 && p.every((x)=>Number.isInteger(x) && x >= 0 && x < size));
                if (type === 'fav') {
                    let idx = s.fav.findIndex((m)=>same(m, p));
                    if (idx < 0) s.fav.push(p);
                    else s.fav.splice(idx, 1);
                    break;
                }
                if (action === 'cacar') {
                    check(validFormation(formation), 'INVALID');
                    cacadaParte(w, s, payload, add, busy);
                    if (s.returned) s.second = true;
                    break;
                }
                let k = tile(p).k;
                check(validFormation(formation) && challengeValid(s, p, challenge) && (!challenge || action === 'attack'), 'INVALID');
                check(action !== 'scout' || sum(a) === 1, 'REQUIREMENT');
                check(inRealm(p) && !same(s.base, p) && a.length === 4 && a.every((v, k)=>Number.isInteger(v) && v >= 0 && v <= s.army[k]) && sum(a) > 0 && sum(a) <= marchSize(s));
                let dest = town(w, p);
                check(k !== 6 || action === 'capital' && same(p, capital), 'IMPERIAL_SHIELD');
                check(action === 'capital' && same(p, capital) || action === 'scout' && k !== 6 && tile(p).name !== 'Rio' || (action === 'attack' || action === 'rally' && (s === w || s.human) && !same(p, first)) && [
                    4,
                    5
                ].includes(k) || action === 'attack' && k >= 0 && k < 4 && !!pontoOcupado(w, p) || action === 'gather' && k >= 0 && k < 4 || dest && action === 'raid' && !allied(s, dest) || dest && action === 'assist' && dest !== s && allied(s, dest));
                if (k === 5 && action !== 'scout') {
                    check(!protectedFort(w, s, p) && !(w.used[String(p)] > s.t), 'PROTECTED');
                    check(s.estates.lands.length < territoryLimit(s), 'TERRITORY_CAPACITY');
                }
                if (action === 'assist' && (s === w || s.human)) {
                    check(dest.levels[14] > 0, 'REQUIREMENT');
                    const la = governors(w).flatMap((g)=>g.jobs.filter((x)=>x.action === 'assist' && x.kind !== 'back' && same(x.p, p))).reduce((n, x)=>n + sum(x.a), 0);
                    check(la + sum(a) <= RULES.alianca.reforcoPorEmbaixada * dest.levels[14], 'ASSIST_FULL');
                }
                const ocupante = action === 'attack' && k < 4 ? pontoOcupado(w, p) : null;
                if (action === 'gather') check(!pontoOcupado(w, p), 'OCCUPIED');
                if (ocupante) {
                    const motivo = disputaBloqueio(w, s, ocupante.b);
                    check(!motivo, motivo);
                    check(confirm === true || !(s === w || s.human ? protecaoPerdas(s).length : s.t < s.region.shield), 'SHIELD');
                }
                if (action === 'raid') {
                    check(!pact(s, dest, w.t), 'TREATY');
                    check(safeUntil(dest) <= s.t, 'PROTECTED');
                    check(!newcomer(dest, s.t), 'NEWCOMER');
                    check(confirm === true || !(s === w || s.human ? protecaoPerdas(s).length : s.t < s.region.shield), 'SHIELD');
                }
                let q = officer ?? officers.find((x)=>!busy(x));
                check(officers.includes(q) && !busy(q) && s.jobs.filter((j)=>j.p).length < marchLimit(s), 'QUEUE_BUSY');
                let ally = action === 'rally' ? reservePartner(w, s) : null;
                let sec = marchSeconds(w, s, p, a);
                if (action === 'capital') {
                    check([
                        0,
                        1,
                        2
                    ].includes(post), 'INVALID');
                    check(canContend(w, s, sec, post), 'CUP');
                    launchCapital(w, s);
                }
                add('out', q, {
                    cost: zero(),
                    sec
                }, {
                    a,
                    p,
                    action,
                    formation,
                    challenge,
                    route: route(p, s.base),
                    ...action === 'capital' ? {
                        post
                    } : {},
                    ...dest ? {
                        who: lordOf(dest)
                    } : ocupante ? {
                        who: lordOf(ocupante.b),
                        ponto: true
                    } : {}
                });
                if (k === 5) s.jobs.at(-1).previous = String(owner(w, p)?.base || '');
                if (ally) {
                    let j = s.jobs.at(-1);
                    ally.army[0] -= 10;
                    ally.region.loan = 10;
                    j.partner = ally.base;
                    j.assist = 10;
                    let delay = 1000 * rallyDelay(s);
                    j.start += delay;
                    j.end += delay;
                }
                if (action === 'raid' || ocupante) {
                    s.region.shield = 0;
                    s.region.peace = 0;
                    s.region.hostil = s.t;
                    s.region.raids++;
                }
                const marcha = s.jobs.at(-1);
                s.region.dispatches++;
                a.forEach((v, k)=>s.army[k] -= v);
                if (action === 'raid') requestReinforcement(w, dest, marcha);
                if (s.returned) s.second = true;
                break;
            }
        case 'skip':
            s.skip = true;
            break;
        case 'reward':
            {
                const prontas = storyMissoes(s);
                check(prontas > 0, 'EMPTY');
                for(let k = payload.todas === true ? prontas : 1; k > 0; k--){
                    s.reward++;
                    s.boost = Math.min(itemLimit, s.boost + 1);
                    rewardItem(s);
                    credit(s, missionReward(s), 'Missão');
                    addLordXP(s, s.reward > 19 ? 100 : 40);
                }
                break;
            }
        case 'pending':
            {
                check(s.pending.some((v, k)=>v > 0 && s.r[k] < cap(s)), 'EMPTY');
                let d = s.pending;
                s.pending = zero();
                credit(s, d, 'Carga');
                break;
            }
        case 'aid':
            {
                check(s.t >= s.aid);
                const d = aidPlan(s), troops = aidTroops(s);
                check(sum(d) > 0 || troops > 0, 'EMPTY');
                s.aid = s.t + ECONOMY.aidCooldownHours * 3600000;
                if (sum(d)) credit(s, d, 'Socorro');
                if (troops) s.army[0] += troops;
                break;
            }
        case 'caca':
            cacaOrder(s, payload);
            break;
        case 'vip':
            check(s === w || s.human, 'FORBIDDEN');
            vipOrder(s, payload);
            break;
        case 'post':
            check(s === w || s.human, 'FORBIDDEN');
            postOrder(s, payload);
            break;
        case 'story':
            check(s === w || s.human, 'FORBIDDEN');
            storyOrder(s, payload);
            break;
        case 'perfil':
            check(s === w || s.human, 'FORBIDDEN');
            perfilOrder(s, payload);
            break;
        default:
            throw Error('INVALID');
    }
    if (type === 'boost' || type === 'finish' || type === 'useItem' && itemsById[item].kind === 'speed') storyMark(s, 'acelerar');
    if (type === 'finish') storyMark(s, 'gratis');
    storySync(s);
    s.v++;
}
function missionReward(s, next = false) {
    const r = s.reward + (next ? 1 : 0);
    return s.pioneer ? r <= 19 ? [
        70,
        50,
        30,
        0
    ] : [
        1500,
        1250,
        900,
        450
    ].map((v)=>v * (r - 18)) : [
        40,
        40,
        20,
        5
    ];
}
function power(s) {
    return s.publicPower ?? sum(s.levels) * 100 + (sum(s.army) + sum(s.hurt) + s.region.loan + sum(s.jobs.filter((j)=>j.p || j.kind === 'heal').flatMap((j)=>[
            ...j.a || [],
            ...j.wounds || []
        ]))) * 10 + sum(s.tech) * 70;
}
function newWorld(t) {
    let s = initial(t);
    s.start = t;
    s.seat = -1;
    s.bots = rivals.map((_, i)=>{
        let b = initial(t);
        b.next = t + (i + 1) * 30000;
        b.base = seats[i].slice();
        b.seat = i;
        b.region.shield = 0;
        b.region.clan = i % 2;
        return b;
    });
    ensureAlliances(s);
    return s;
}
function turnBot(s, b, i, ativo = true) {
    let role = i % 4, rank = [
        1,
        5,
        6,
        3,
        0,
        7,
        8,
        2,
        4,
        9,
        12
    ];
    if (role === 1) rank = [
        1,
        3,
        5,
        6,
        0,
        2,
        7,
        8,
        4,
        12
    ];
    if (b.levels[0] >= 4) rank.push(10, 11, 13, 14, 15);
    for (const t of [
        5,
        1,
        16
    ]){
        const k = slotsOf(t).find((k)=>b.levels[k] < b.levels[0] && !castleLock(b, k));
        if (k !== undefined) rank.push(k);
    }
    if (!b.levels[1]) rank = [
        1
    ];
    let send = (type, data = {})=>{
        try {
            act(b, type, data, s);
            return true;
        } catch  {
            return false;
        }
    };
    askHelp(s, b);
    if (!ativo) {
        proposePact(s, b, i);
        botAlliance(s, b, i);
        if (!b.jobs.some((j)=>j.p) && !botCup(s, b, i)) botWar(s, b, i);
        return;
    }
    send('collect');
    if (b.pending.some((v, k)=>v > 0 && b.r[k] < cap(b))) send('pending');
    if (taxes(b, b.t).some((v)=>v >= 3600000) && b.r.some((v)=>v < cap(b) * .8)) send('tax');
    let reserveCost = zero();
    const faminto = rate(b, 1) < upkeepPerHour(b) * 1.25;
    if (faminto && !busyBot(b, 'build')) {
        for (const i of slotsOf(5).filter((i)=>!castleLock(b, i) && b.levels[i] < b.levels[0]).sort((x, y)=>b.levels[x] - b.levels[y]))if (send('build', {
            i
        })) break;
    }
    if (!b.levels[3] && !busyBot(b, 'build')) {
        const h = nextInvestment(b, 3);
        if (h && !h.inProgress && !h.d.req.length) send('build', {
            i: h.i
        });
    }
    if (role < 2 && !b.levels[14] && !busyBot(b, 'build')) {
        const h = nextInvestment(b, 14);
        if (h && !h.inProgress && !h.d.req.length) send('build', {
            i: h.i
        });
    }
    if (!faminto && !busyBot(b, 'build')) for(let u = 1; u < (role > 1 ? 4 : 3); u++){
        const t = schools[u];
        if (b.levels[0] < 10 || b.levels[t] >= Math.max(1, b.levels[0] - 7)) continue;
        const h = nextInvestment(b, t);
        if (h && !h.inProgress && !h.d.req.length && h.d.cost.every((v, k)=>v * (b.levels[t] ? 8 : 3) <= b.r[k]) && send('build', {
            i: h.i
        })) break;
    }
    if (role > 1 && !faminto && !busyBot(b, 'build') && marchSize(b) < sum(b.army) && b.levels[15] < b.levels[0]) {
        const h = nextInvestment(b, 15);
        if (h && !h.inProgress && !h.d.req.length && h.d.cost.every((v, k)=>v * 2 <= b.r[k])) send('build', {
            i: h.i
        });
    }
    if (b.levels[0] >= RULES.maestria.requisitos[0] && b.levels[8] < b.levels[0] && !faminto && !busyBot(b, 'build')) {
        const h = nextInvestment(b, 8);
        if (h && !h.inProgress && !h.d.req.length && h.d.cost.every((v, k)=>v * 2 <= b.r[k])) send('build', {
            i: h.i
        });
    }
    if (!busyBot(b, 'build')) {
        const target = nextInvestment(b);
        if (target && !target.inProgress) {
            reserveCost = target.d.cost;
            if (!target.d.req.length) send('build', {
                i: target.i
            });
        }
        if (!busyBot(b, 'build') && target) {
            const missing = target.d.cost.map((v, k)=>v > b.r[k] && rate(b, k) === 0 ? k : -1).filter((k)=>k >= 0);
            for (const k of missing){
                const producer = nextInvestment(b, [
                    1,
                    5,
                    6,
                    7
                ][k]);
                if (producer && !producer.inProgress && !producer.d.req.length && send('build', {
                    i: producer.i
                })) break;
            }
            if (!busyBot(b, 'build') && !sum(b.army) && !b.levels[2]) send('build', {
                i: 2
            });
            if (!busyBot(b, 'build')) {
                const falta = [
                    0,
                    1,
                    2,
                    3
                ].filter((k)=>target.d.cost[k] > b.r[k]);
                const p = bestProducer(b, [
                    ...new Set([
                        ...falta,
                        ...rate(b, 1) * .7 < armyCapacity(b) * ARMY_SHARE[personalityAt(i).nome] ? [
                            1
                        ] : []
                    ])
                ]);
                if (p) send('build', {
                    i: p.i
                });
            }
        }
        if (!target) {
            for (const k of rank)if (b.levels[k] < b.levels[0] && send('build', {
                i: k
            })) break;
        }
    }
    botCivic(b, send, i, faminto, reserveCost);
    const afford = (d)=>d.cost.every((v, k)=>v <= Math.max(0, b.r[k] - reserveCost[k]));
    if (b.levels[12] && !faminto && !b.jobs.some((j)=>j.q === 'trap')) {
        const n = Math.min(20, Math.floor(trapCapacity(b) * personalityAt(i).armadilhas) - b.traps);
        if (n > 0 && trapPlan(b, n).cost.every((v, k)=>v * 4 <= Math.max(0, b.r[k] - reserveCost[k]))) send('trap', {
            n
        });
    }
    if (sum(b.hurt) && b.levels[3] && healMax(b)) send('heal');
    if (b.levels[8]) {
        const k = nextResearch(b, i);
        if (k >= 0) {
            const d = techPlan(b, k);
            if (afford(d) || d.cost.every((v, n)=>v <= Math.min(b.r[n], rate(b, n) * 48))) send('tech', {
                i: k
            });
        }
    }
    proposePact(s, b, i);
    botAlliance(s, b, i);
    if (!faminto) for(let u = 0; u < 4; u++){
        const d = promotionPlan(b, u);
        if (!d.block && b.army[u] >= 20 && d.cost.every((v, k)=>v * 3 <= Math.max(0, b.r[k] - reserveCost[k]))) {
            send('promote', {
                i: u,
                n: d.tier
            });
            break;
        }
    }
    if (!faminto) for(let u = 0; u < 3; u++){
        const x = personalityAt(i).ramos[u];
        if (!x || b.branch[u]) continue;
        const d = branchPlan(b, u, x);
        if (!d.block && b.army[u] >= 20 && d.cost.every((v, k)=>v * 3 <= Math.max(0, b.r[k] - reserveCost[k]))) {
            send('specialize', {
                i: u,
                n: x
            });
            break;
        }
    }
    const alvo = armyGoal(b, i);
    if (!faminto && sum(b.army) < alvo) {
        const ratio = role === 2 ? [
            .45,
            .25,
            .25,
            .05
        ] : role === 3 ? [
            .5,
            .18,
            .12,
            .2
        ] : [
            .6,
            .24,
            .12,
            .04
        ];
        const options = b.levels[0] < 5 ? [
            0
        ] : [
            0,
            1,
            2,
            3
        ].filter((u)=>b.levels[schools[u]]).sort((u, v)=>b.army[u] / ratio[u] - b.army[v] / ratio[v]);
        for (const u of options){
            const n = recruitOrder(b, u, alvo, reserveCost);
            if (n > 0 && send('train', {
                i: u,
                n
            })) break;
        }
        if (b.levels[0] >= 5) b.strategy.formation = activeFormation(b.army, 1);
    }
    if (!sum(b.army) && !b.jobs.some((j)=>j.p)) send('aid');
    if (b.jobs.some((j)=>j.p) || botCup(s, b, i) || botWar(s, b, i) || botPonto(s, b, i) || botChefe(s, b, i) || botCaca(s, b, i)) return;
    let [x, y] = b.base, opts = [];
    for(let dx = -7; dx <= 7; dx++)for(let dy = -7; dy <= 7; dy++){
        let p = [
            x + dx,
            y + dy
        ], { k, l } = tile(p);
        if (k === 5 && role === 2 && b.estates.lands.length < territoryLimit(b) && b.army[0] >= l * 23 && b.levels[3] && !protectedFort(s, b, p) && !(s.used[String(p)] > s.t) && pveWorth(s, b, p, 5)) {
            opts.push({
                p,
                k,
                score: Math.hypot(dx, dy) - 10
            });
            continue;
        }
        if (k < 0 || k > 4 || same(p, first) || s.used[String(p)] > s.t || k < 4 && nodeStock(s, p, s.t) < 100) continue;
        if (k === 4 && (role === 0 || role === 1 || l * 17 > b.army[0] || !b.levels[3] || !pveWorth(s, b, p, 4))) continue;
        let score = Math.hypot(dx, dy) + (k === 4 ? -6 : (b.r[k] + Math.floor(b.stock[k] / 3600000)) / cap(b) * 12 - (reserveCost[k] > b.r[k] ? 12 : 0)) + hash(x + dx, y + dy, Math.floor(s.t / 900000)) % 5;
        opts.push({
            score,
            p,
            k
        });
    }
    let pick = opts.sort((a, b)=>a.score - b.score)[0];
    if (pick) send('march', {
        a: b.levels[0] >= 5 ? botMarchArmy(b, .85) : [
            Math.min(b.army[0], 40 * b.levels[0]),
            0,
            0,
            0
        ],
        formation: b.levels[0] >= 5 ? activeFormation(botMarchArmy(b, .85), 1) : 0,
        p: pick.p,
        action: pick.k >= 4 ? 'attack' : 'gather'
    });
}
function botCivic(b, send, i, faminto, reserva) {
    const sobra = (cost, vezes)=>cost.every((v, k)=>v * vezes <= Math.max(0, b.r[k] - reserva[k])) || cost.every((v, k)=>v * vezes * 4 <= b.r[k]);
    if (!faminto && !busyBot(b, 'build') && b.levels[0] >= 8) {
        let t = -1;
        for (const c of CIVIC_TYPES)if (!castleLock(b, c) && b.levels[c] < b.levels[0] && (t < 0 || b.levels[c] < b.levels[t])) t = c;
        const h = t < 0 ? null : nextInvestment(b, t);
        if (h && !h.inProgress && !h.d.req.length && sobra(h.d.cost, 6)) send('build', {
            i: h.i
        });
    }
    if (b.levels[POCO]) {
        const w = wellInfo(b);
        for(let n = 0; n < w.restamGratis; n++)send('wish', {
            i: (n + i) % 4
        });
        const g = gearState(b), forja = b.levels[FERRARIA], teto = RULES.equipamento.forjaPorRaridade.reduce((r, n, k)=>forja >= n ? k : r, 0);
        const quer = forja > 0 && [
            0,
            1,
            2,
            3,
            4,
            5
        ].some((s)=>{
            const x = gearItem(b, g.worn[s]);
            return !x || x.rarity < teto;
        });
        if (quer && w.restamPagos && w.uso.paid < 8 && sobra(wellInfo(b).custo, 20)) send('wishPaid');
    }
    if (b.levels[MERCADO]) {
        const falta = [
            0,
            1,
            2,
            3
        ].filter((k)=>reserva[k] > b.r[k]).sort((x, y)=>reserva[y] / (1 + b.r[y]) - reserva[x] / (1 + b.r[x]))[0], sobra = [
            0,
            1,
            2,
            3
        ].filter((k)=>k !== falta).sort((x, y)=>b.r[y] - reserva[y] * 4 - (b.r[x] - reserva[x] * 4))[0];
        if (falta !== undefined) {
            const p = trocaPlano(b, sobra, falta, 1), n = Math.min(p.maximo, Math.floor((b.r[sobra] - reserva[sobra] * 4) / 4));
            if (n > 0 && trocaPlano(b, sobra, falta, n).recebe >= 100) send('troca', {
                i: sobra,
                para: falta,
                n
            });
        }
    }
    if (b.levels[TAVERNA]) {
        for (const c of contracts(b))if (!c.claimed && c.progress >= c.goal) send('contract', {
            i: c.i
        });
    }
    if (b.levels[FERRARIA]) botForge(b, send, i, reserva);
}
function botForge(b, send, i, reserva) {
    const e = RULES.equipamento, level = b.levels[FERRARIA], line = [
        2,
        1,
        0,
        0
    ][i % 4], g = gearState(b);
    const sobra = (cost, vezes)=>cost.every((v, k)=>v * vezes <= Math.max(0, b.r[k] - reserva[k])) || cost.every((v, k)=>v * vezes * 4 <= b.r[k]), livre = !b.jobs.some((j)=>j.p);
    if (livre) for (const x of g.items){
        const atual = gearItem(b, g.worn[x.slot]);
        if (atual !== x && lordLevel(b) >= e.nivelSenhor[x.tier] && (!atual || gearValue(x) > gearValue(atual))) send('equip', {
            n: x.id
        });
    }
    for (const x of g.items.slice())if (!g.worn.includes(x.id) && livre) send('salvage', {
        n: x.id
    });
    for(let n = 1; n <= 4; n++)if (itemCount(b, 'mat' + n) >= 12) send('combine', {
        item: 'mat' + n
    });
    if (!b.jobs.some((j)=>j.q === 'forge')) {
        let tier = lordTier(b);
        while(tier > 0 && level < e.forjaPorTier[tier])tier--;
        for(let rarity = 4; rarity >= 0; rarity--){
            if (level < e.forjaPorRaridade[rarity] || itemCount(b, 'mat' + (rarity + 1)) < e.materiais || !sobra(forgeCost(b, rarity, tier).cost, 3)) continue;
            const novo = {
                rarity,
                tier,
                plus: 0
            }, slot = [
                0,
                1,
                2,
                3,
                4,
                5
            ].find((s)=>{
                const a = gearItem(b, g.worn[s]);
                return !a || gearValue(novo) > gearValue(a) * 1.15;
            });
            if (slot !== undefined) {
                send('forge', {
                    i: slot,
                    line,
                    rarity,
                    tier
                });
                break;
            }
        }
    }
    const alvo = wornItems(b).filter((x)=>x.plus < e.aprimoramentoMax).sort((x, y)=>x.plus - y.plus)[0];
    if (alvo && livre && sobra(enhanceCost(b, alvo).cost, 4)) send('enhance', {
        n: alvo.id
    });
}
function busyBot(b, q) {
    return b.jobs.some((j)=>q === 'build' ? j.kind === 'build' : j.q === q);
}
const simFaults = [];
function survives(s, b, step) {
    const probe = ()=>{
        const c = structuredClone(s);
        c.bots.forEach((x)=>x.next = Math.max(x.next, c.t + 1));
        return c;
    };
    const c = probe(), k = [
        s,
        ...s.bots
    ].indexOf(b), antes = valid(c);
    try {
        step(c, [
            c,
            ...c.bots
        ][k]);
        c.bots.forEach((x)=>x.next = Math.max(x.next, c.t + 1));
        return valid(c) || !antes;
    } catch (e) {
        simFaults.push(String(e?.message || e));
        return false;
    }
}
const catchUpStep = (ausencia)=>RULES.mundo.recuperacao.find((f)=>ausencia <= f.ate).passo;
function simulate(s, t, safe = false) {
    if (t < s.t) return;
    let bots = s.bots, all = [
        s,
        ...bots
    ];
    presentAt = s.t;
    const priority = [
        'build',
        'tech',
        'train',
        'heal',
        'trap',
        'back',
        'hold',
        'out'
    ];
    let sino = -1, chefes;
    while(true){
        let bell = wakeCup(s, Math.min(t, presentAt + RULES.mundo.capitalRecuperacaoMs));
        if (sino < 0 || s.cacadas?.chefes !== chefes) {
            sino = chefeSino(s, t);
            chefes = s.cacadas?.chefes;
        }
        let at = Math.min(bell, sino);
        for (const b of all)for (const j of b.jobs)if (j.end < at) at = j.end;
        for (const b of bots)if (!b.human && b.next < at) at = b.next;
        if (at > t) break;
        for (let b of all){
            accrueStock(b, at);
            if (b !== s) b.used = s.used;
        }
        if (at === bell) {
            if (!s.cup.done) settleCup(s);
            else {
                s.cup = season(at);
                s.v++;
            }
        }
        if (at === sino) {
            chefesAtualiza(s, at);
            sino = -1;
        }
        const due = [];
        all.forEach((b, i)=>{
            for (const j of b.jobs)if (j.end === at) due.push({
                b,
                j,
                i
            });
        });
        if (due.length > 1) due.sort((a, b)=>priority.indexOf(a.j.kind) - priority.indexOf(b.j.kind) || a.i - b.i || a.j.id - b.j.id);
        for (let { b, j } of due){
            const n = b.jobs.indexOf(j);
            if (safe && !survives(s, b, (c, x)=>finish(x, x.jobs.splice(n, 1)[0], c))) {
                b.jobs.splice(n, 1);
                discardJob(s, b, j);
                simFaults.push('fila ' + j.kind);
            } else {
                b.jobs.splice(n, 1);
                finish(b, j, s);
            }
            if (b === s || b.human) storySync(b);
            b.v++;
        }
        for (let [i, b] of bots.entries()){
            if (b.human) {
                b.used = {};
                continue;
            }
            if (b.next === at) {
                const passo = catchUpStep(at - presentAt);
                let ativo = false;
                for(let k = 0; k < passo && !ativo; k += RULES.mundo.turnoMs)ativo = botAwake(s, i, at - k);
                turnSpan = passo / RULES.mundo.turnoMs;
                const pilha = Error.stackTraceLimit;
                Error.stackTraceLimit = 0;
                try {
                    if (!safe || survives(s, b, (c, x)=>turnBot(c, x, i, ativo))) turnBot(s, b, i, ativo);
                } finally{
                    Error.stackTraceLimit = pilha;
                }
                turnSpan = 1;
                b.next += passo;
            }
            b.used = {};
            b.mail.length = Math.min(3, b.mail.length);
            b.ledger = b.ledger.slice(-8);
        }
    }
    advance(s, t);
    if (clockCapital(s) >= cycle) {
        s.cup = season(s.start + Math.floor((t - s.start) / cycle) * cycle);
        if (clockCapital(s) >= finalBell) s.cup.done = true;
    }
    for (let b of bots){
        if (b.human) advance(b, t, s);
        else {
            accrueStock(b, t);
            if (b.next <= t) b.next = t + RULES.mundo.turnoMs;
        }
    }
    presentAt = 0;
    for (const b of all)if (b === s || b.human) {
        postAviso(b);
        vipAviso(b);
    }
    for (const k of Object.keys(s.used))if (s.used[k] <= s.t) delete s.used[k];
    pruneNodes(s);
    cacaLimpa(s);
}
function pioneerWorld(t) {
    const s = newWorld(t);
    s.pioneer = true;
    for (const b of s.bots)b.pioneer = true;
    s.levels = names.map((_, i)=>+[
            0,
            13
        ].includes(i));
    s.army = zero();
    s.r = [
        200,
        0,
        0,
        0
    ];
    s.boost = 0;
    s.inventory = {
        supplies: 1,
        tpStart: 1
    };
    s.region.shield = t + day * 3;
    s.story = storyNew();
    s.perfil = perfilNew();
    vipIniciar(s);
    return s;
}
const chapters = [
    'Construa a serraria',
    'Recolha a madeira',
    'Plante a primeira fazenda',
    'Monte a tenda militar',
    'Erga o muro',
    'Amplie o castelo para o nível 2',
    'Construa o quartel',
    'Treine 30 soldados de infantaria',
    'Construa o hospital',
    'Vença o primeiro acampamento',
    'Aguarde o retorno',
    'Amplie o castelo para o nível 3',
    'Amplie o castelo para o nível 4',
    'Erga o castelo real',
    'Fortaleça o castelo para o nível 6',
    'Funde a vila de pedra · nível 7',
    'Consolide a vila · nível 8',
    'Eleve o burgo · nível 9',
    'Conclua a era do burgo · nível 10',
    ...Array.from({
        length: 30
    }, (_, i)=>'Evolua o castelo para o nível ' + (i + 11))
];
const guidance = [
    1,
    1,
    5,
    16,
    12,
    0,
    2,
    2,
    3,
    -1,
    -1,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    ...Array(30).fill(0)
];
function chapter(s) {
    let l = s.levels;
    return [
        l[1],
        s.taken,
        l[5],
        l[16],
        l[12],
        l[0] >= 2,
        l[2],
        s.trained >= 30,
        l[3],
        s.won,
        s.returned,
        l[0] >= 3,
        l[0] >= 4,
        l[0] >= 5,
        ...Array.from({
            length: 35
        }, (_, i)=>l[0] >= i + 6)
    ].findIndex((v)=>!v);
}
const agendaDe = (s)=>s.agenda || [];
const agendaLimite = (s)=>s.levels[0] < RULES.obras.agendaCastelo ? 0 : RULES.obras.agenda + (vipAtivo(s) ? RULES.obras.agendaVip : 0);
function niveisPrevistos(s) {
    const l = s.levels.slice();
    for (const j of s.jobs)if (j.kind === 'build') l[j.i] += j.demolition ? -1 : 1;
    for (const a of agendaDe(s))l[a.i]++;
    return l;
}
function agendaPlano(s, i) {
    const niveis = niveisPrevistos(s), d = plan({
        ...s,
        levels: niveis
    }, i), alvo = niveis[i] + 1;
    const erro = !agendaLimite(s) ? 'REQUIREMENT' : agendaDe(s).length >= agendaLimite(s) ? 'AGENDA_CHEIA' : !niveis[i] || alvo > MAX_LEVEL || d.req.length ? 'REQUIREMENT' : d.cost.some((v, k)=>v > s.r[k]) ? 'INSUFFICIENT_RESOURCES' : '';
    return {
        ...d,
        alvo,
        erro
    };
}
const agendaDevolve = (s, a, parte, motivo)=>credit(s, a.cost.map((v)=>Math.floor(v * parte)), motivo);
function agendaRevisa(s) {
    const pedidos = agendaDe(s);
    if (!pedidos.length) return;
    s.agenda = [];
    for (const a of pedidos){
        const niveis = niveisPrevistos(s);
        if (niveis[a.i] === a.alvo - 1 && !plan({
            ...s,
            levels: niveis
        }, a.i).req.length) s.agenda.push(a);
        else agendaDevolve(s, a, 1, 'Agenda · obra devolvida');
    }
    if (!s.agenda.length) delete s.agenda;
}
function agendaAvanca(s) {
    if (!s.agenda) return;
    agendaRevisa(s);
    for(let q = freeBuildQueue(s); q; q = freeBuildQueue(s)){
        const a = agendaDe(s).find((a)=>s.levels[a.i] === a.alvo - 1 && !s.jobs.some((j)=>j.kind === 'build' && j.i === a.i) && !plan(s, a.i).req.length);
        if (!a) break;
        s.agenda.splice(s.agenda.indexOf(a), 1);
        s.jobs.push({
            kind: 'build',
            q,
            i: a.i,
            cost: a.cost,
            id: ++s.id,
            start: s.t,
            end: s.t + 1000 * plan(s, a.i).sec,
            agendada: true
        });
    }
    if (!agendaDe(s).length) delete s.agenda;
}
function agendaOrder(s, type, { i }) {
    if (type === 'agenda') {
        check(Number.isInteger(i) && i >= 0 && i < names.length, 'INVALID');
        const p = agendaPlano(s, i);
        check(!p.erro, p.erro);
        book(s, p.cost.map((v)=>-v), 'Obra agendada');
        s.agenda = [
            ...agendaDe(s),
            {
                id: ++s.id,
                i,
                alvo: p.alvo,
                cost: p.cost
            }
        ];
    } else {
        const a = agendaDe(s).find((a)=>a.id === i);
        check(a, 'INVALID');
        s.agenda.splice(s.agenda.indexOf(a), 1);
        agendaDevolve(s, a, ECONOMY.refundRate, 'Cancelamento');
    }
    agendaAvanca(s);
}
function validAgenda(s) {
    const nat = (n)=>Number.isSafeInteger(n) && n >= 0;
    return s.agenda === undefined || Array.isArray(s.agenda) && s.agenda.length > 0 && s.agenda.length <= RULES.obras.agenda + RULES.obras.agendaVip && new Set(s.agenda.map((a)=>a?.id)).size === s.agenda.length && Array.from(s.agenda).every((a)=>a && nat(a.id) && a.id <= s.id && Number.isInteger(a.i) && a.i >= 0 && a.i < names.length && Number.isInteger(a.alvo) && a.alvo > 1 && a.alvo <= MAX_LEVEL && Array.isArray(a.cost) && a.cost.length === 4 && Array.from(a.cost).every(nat));
}
function repairAgenda(s) {
    if (validAgenda(s)) return false;
    if (Array.isArray(s.agenda)) {
        for (const a of s.agenda)if (isWholeList(a?.cost, 4) && a.cost.every((v)=>v <= cap(s))) s.r = s.r.map((v, k)=>Math.min(cap(s), v + a.cost[k]));
    }
    delete s.agenda;
    return true;
}
function validRecord(j) {
    const nat = (n)=>Number.isSafeInteger(n) && n >= 0;
    const nats = (a)=>Array.from(a).every(nat);
    if (!j || typeof j !== 'object') return false;
    if (j.formation !== undefined && !validFormation(j.formation)) return false;
    if (j.challenge !== undefined && (!nat(j.challenge) || j.challenge > MAX_LEVEL || j.challenge > 0 && (j.challenge < 5 || j.action !== 'attack' || tile(j.p).k !== 4 || same(j.p, first)))) return false;
    if (j.intel !== undefined && (!nat(j.intel.castle) || j.intel.castle < 1 || j.intel.castle > MAX_LEVEL || !validFormation(j.intel.formation) || j.intel.defense !== undefined && (!Number.isFinite(j.intel.defense) || j.intel.defense < 0) || !Array.isArray(j.intel.loot) || j.intel.loot.length !== 4 || !nats(j.intel.loot))) return false;
    if (j.partner && (!inRealm(j.partner) || !nat(j.assist) || j.assist > 10)) return false;
    if (j.route && (!Array.isArray(j.route.stops) || !Array.isArray(j.route.weight) || !j.route.stops.every((p)=>Array.isArray(p) && p.length === 2 && p.every(nat)) || !j.route.weight.every(Number.isFinite))) return false;
    if (j.motionAt !== undefined || j.motionFraction !== undefined || j.travelDuration !== undefined) {
        if (![
            'out',
            'back'
        ].includes(j.kind) || !nat(j.motionAt) || j.motionAt < j.start || j.motionAt > j.end || !Number.isFinite(j.motionFraction) || j.motionFraction < 0 || j.motionFraction > 1 || !nat(j.travelDuration) || j.travelDuration < 1) return false;
    }
    if (j.kind === 'hold' && (!nat(j.duration) || !j.wounds || !j.loss)) return false;
    if ([
        j.colhido,
        j.saque
    ].some((n)=>n !== undefined && !nat(n))) return false;
    if (j.battle && (!Array.isArray(j.battle.left) || !Array.isArray(j.battle.enemy))) return false;
    if (j.allyLoot && (!Array.isArray(j.allyLoot) || !nats(j.allyLoot))) return false;
    if (!validCacaJob(j)) return false;
    if (!nat(j.id) || !nat(j.start) || !nat(j.end) || typeof j.q !== 'string' || ![
        'Lia',
        'Breno',
        'Íris',
        'build',
        'build2',
        'build3',
        'tech',
        'heal',
        'trap',
        'forge',
        'train0',
        'train1',
        'train2',
        'train3'
    ].includes(j.q)) return false;
    if ([
        'out',
        'back',
        'hold'
    ].includes(j.kind) && (!Array.isArray(j.p) || j.p.length !== 2 || !j.p.every((v)=>nat(v) && v < size) || !Array.isArray(j.a))) return false;
    if ([
        'build',
        'train',
        'tech'
    ].includes(j.kind) && (!nat(j.i) || j.i >= ({
        build: names.length,
        train: 4,
        tech: research.length
    })[j.kind])) return false;
    if ([
        'heal',
        'train'
    ].includes(j.kind) && !j.a) return false;
    for (let k of [
        'a',
        'original',
        'loot',
        'wounds',
        'guard',
        'loss'
    ])if (j[k] && (!Array.isArray(j[k]) || j[k].length !== 4 || !nats(j[k]))) return false;
    return true;
}
const validMail = (m)=>validRecord(m) && Array.isArray(m.p) && m.p.length === 2 && Array.isArray(m.a) && m.a.length === 4 && Array.from(m.a).every((n)=>Number.isSafeInteger(n) && n >= 0) && (m.title === undefined || typeof m.title === 'string');
function scrubText(o, depth = 0) {
    if (!o || typeof o !== 'object' || depth > 12) return o;
    for (const k of Object.keys(o)){
        const v = o[k];
        if (typeof v === 'string') o[k] = v.replace(/[<>"`]/g, '');
        else scrubText(v, depth + 1);
    }
    return o;
}
const count = (v)=>Number.isSafeInteger(v) && v >= 0;
function whole(v, reserve = 0) {
    const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
    if (typeof n === 'number' && n >= 0 && n <= Number.MAX_SAFE_INTEGER) return Math.floor(n);
    return count(reserve) ? reserve : 0;
}
const wholeList = (a, n, reserve)=>Array.from({
        length: n
    }, (_, i)=>whole(a?.[i], reserve?.[i]));
const isWholeList = (a, n)=>{
    if (!Array.isArray(a) || a.length !== n) return false;
    for(let i = 0; i < n; i++)if (!count(a[i])) return false;
    return true;
};
const point = (p)=>Array.isArray(p) && p.length === 2 && p.every((v)=>count(v) && v < size);
const jobKinds = [
    'out',
    'back',
    'hold',
    'heal',
    'tech',
    'build',
    'train',
    'trap',
    'forge'
];
const jobContent = (j)=>JSON.stringify([
        j.kind,
        j.start,
        j.end,
        j.i,
        j.p,
        j.a,
        j.cost,
        j.action
    ]);
function discardJob(w, b, j) {
    if (!j || typeof j !== 'object') return;
    const add = (k, v, max)=>{
        if (isWholeList(v, 4) && Array.isArray(b[k]) && sum(v) <= max) b[k] = b[k].map((x, i)=>whole(x) + v[i]);
    };
    const troops = 2 * armyCapacity(b);
    if (isWholeList(j.cost, 4) && j.cost.every((v)=>v <= cap(b))) b.r = b.r.map((x, i)=>Math.min(cap(b), whole(x) + j.cost[i]));
    if (j.kind === 'heal') add('hurt', j.a, beds(b) + troops);
    if (j.kind === 'forge' && /^mat[1-5]$/.test(j.mats?.id) && count(j.mats.n) && j.mats.n <= RULES.equipamento.materiais) b.inventory = {
        ...b.inventory,
        [j.mats.id]: Math.min(itemLimit, whole(b.inventory?.[j.mats.id]) + j.mats.n)
    };
    if ([
        'out',
        'back',
        'hold'
    ].includes(j.kind)) {
        add('army', j.a, troops);
        add('hurt', j.wounds, troops);
        if (j.partner && town(w, j.partner)) try {
            restorePartner(w, j);
        } catch  {}
        if (j.action === 'capital' && w.cup) {
            const i = position(w, b);
            if (j.post) {
                const t = w.cup.towers?.[j.post - 1];
                if (t && t.owner === i) t.owner = -1;
            } else if (w.cup.owner === i) w.cup.owner = -1;
        }
    }
    if (j.kind === 'build' && b.layout && Number.isInteger(j.i) && !b.levels?.[j.i]) try {
        releaseLot(b, j.i);
    } catch  {
        b.layout[j.i] = null;
    }
}
function repairLevels(b, bk) {
    const levels = wholeList(b.levels, names.length, bk?.levels);
    let castle = levels[0];
    const above = levels.slice(1).filter((v)=>v > castle && v <= MAX_LEVEL).length;
    if (castle < 1 || castle > MAX_LEVEL || above > 1) castle = Math.max(1, whole(bk?.levels?.[0]), ...levels.slice(1).filter((v)=>v <= MAX_LEVEL));
    b.levels = levels.map((v, i)=>i ? Math.min(v, castle) : castle);
}
function repairLayout(b) {
    const fits = ()=>{
        try {
            return validLayout(b);
        } catch  {
            return false;
        }
    };
    if (b.layout === undefined || fits()) return false;
    if (Array.isArray(b.layout)) {
        const old = b.layout;
        b.layout = Array.from({
            length: names.length
        }, (_, i)=>Number.isInteger(old[i]) || Array.isArray(old[i]) && old[i].length === 2 && old[i].every(Number.isInteger) ? old[i] : null);
        const broken = [
            ...b.layout.keys()
        ].reverse().filter((i)=>i && b.layout[i] !== null);
        const retry = ()=>{
            try {
                ensureLayout(b);
            } catch  {}
            return fits();
        };
        if (retry()) return true;
        for (const i of broken){
            const lot = b.layout[i];
            b.layout[i] = null;
            if (retry()) return true;
            b.layout[i] = lot;
        }
    }
    delete b.layout;
    delete b.cityLayoutRevision;
    ensureLayout(b);
    return true;
}
function repairGovernor(w, b, notes, bk = null) {
    const note = (k)=>notes.push(k);
    const model = initial(count(b.t) ? b.t : w.t);
    for (const k of Object.keys(model))if (!Object.hasOwn(b, k)) {
        b[k] = structuredClone(bk?.[k] ?? model[k]);
        note('campo ' + k);
    }
    if (b !== w && !(Array.isArray(b.bots) && !b.bots.length)) {
        b.bots = [];
        note('campo bots');
    }
    let audit = false;
    try {
        audit = validAudit(b);
    } catch  {}
    if (!audit) {
        b.audit = Array.isArray(b.audit) ? b.audit.filter((x)=>validAudit({
                audit: [
                    x
                ]
            })) : [];
        note('auditoria');
    }
    const list = (k, n)=>{
        if (!isWholeList(b[k], n)) {
            b[k] = wholeList(b[k], n, bk?.[k]);
            note(k);
        }
    };
    for (const k of [
        'r',
        'stock',
        'army',
        'hurt',
        'pending',
        'dead'
    ])list(k, 4);
    list('held', names.length);
    list('stockCarry', 4);
    if (b.stockCarry.some((v)=>v > 9)) b.stockCarry = zero();
    for (const k of [
        'boost',
        'reward',
        'trained',
        'healed',
        'lordXP',
        'lordClaimed',
        'dailyStep',
        'aid',
        'traps',
        'foodCarry',
        'id',
        'v',
        'next'
    ])if (!count(b[k])) {
        b[k] = whole(b[k], bk?.[k]);
        note(k);
    }
    b.boost = Math.min(itemLimit, b.boost);
    b.lordXP = Math.min(lordXPFor(LORD_MAX), b.lordXP);
    if (b.dailyStep >= dailyItems.length) b.dailyStep = 0;
    if (!count(b.dailyNext)) {
        b.dailyNext = whole(b.dailyNext, b.t + day);
        note('dailyNext');
    }
    if (b.fame !== undefined && !validFame(b.fame)) {
        delete b.fame;
        note('fama');
    }
    if (!validBuffs(b)) {
        delete b.buffs;
        note('bônus temporários');
    }
    if (!count(b.start) || b.start > b.t) {
        b.start = Math.min(whole(b.start, bk?.start ?? b.t), b.t);
        note('start');
    }
    if (!isWholeList(b.levels, names.length) || b.levels[0] < 1 || b.levels.some((v)=>v > b.levels[0] || v > MAX_LEVEL)) {
        repairLevels(b, bk);
        note('levels');
    }
    if (b.demolitionPeaks !== undefined && !(isWholeList(b.demolitionPeaks, names.length) && b.demolitionPeaks.every((v)=>v <= MAX_LEVEL))) {
        b.demolitionPeaks = wholeList(b.demolitionPeaks, names.length).map((v)=>Math.min(v, MAX_LEVEL));
        note('demolitionPeaks');
    }
    if (b.lordClaimed > Math.floor(lordLevel(b) / 5)) b.lordClaimed = Math.floor(lordLevel(b) / 5);
    if (!isWholeList(b.tech, research.length) || b.tech.some((v, i)=>v > researchLimit(b, i))) {
        b.tech = wholeList(b.tech, research.length, bk?.tech).map((v, i)=>Math.min(v, researchLimit(b, i)));
        note('tech');
    }
    if (!isWholeList(b.tier, 4) || b.tier.some((v)=>v < 1 || v > MAX_TIER)) {
        b.tier = wholeList(b.tier, 4, bk?.tier).map((v)=>Math.max(1, Math.min(MAX_TIER, v)));
        note('tier');
    }
    if (!isWholeList(b.branch, 3) || b.branch.some((v)=>v > 2)) {
        b.branch = wholeList(b.branch, 3, bk?.branch).map((v)=>v > 2 ? 0 : v);
        note('branch');
    }
    b.r = b.r.map((v, i)=>v <= cap(b) ? v : v <= 10 * cap(b) ? cap(b) : Math.min(cap(b), whole(bk?.r?.[i])));
    if (!b.inventory || typeof b.inventory !== 'object' || Array.isArray(b.inventory)) {
        b.inventory = {
            ...bk?.inventory || {}
        };
        note('inventory');
    }
    for (const [k, v] of Object.entries(b.inventory)){
        const n = whole(v);
        if (!Object.hasOwn(itemsById, k) || k === 'speed30' || !(n > 0 && n <= itemLimit)) {
            delete b.inventory[k];
            note('item ' + k);
        } else if (n !== v) {
            b.inventory[k] = n;
            note('item ' + k);
        }
    }
    if (!validStrategy(b)) {
        b.strategy = validStrategy({
            ...b,
            strategy: bk?.strategy
        }) ? structuredClone(bk.strategy) : strategyState(b.t);
        note('strategy');
    }
    try {
        if (!validActivity(b)) throw 0;
    } catch  {
        b.activity = activityState(b.t, b.levels[0]);
        note('activity');
    }
    const base = district(b.t), region = b.region && typeof b.region === 'object' ? b.region : structuredClone(bk?.region || base), spare = bk?.region;
    for (const k of Object.keys(base)){
        if ([
            'xp',
            'talents',
            'gear'
        ].includes(k)) {
            if (!isWholeList(region[k], 4)) region[k] = wholeList(region[k], 4, spare?.[k]);
        } else if (k === 'points') {
            if (!isWholeList(region[k], 2)) region[k] = wholeList(region[k], 2, spare?.[k]);
        } else if (k === 'tech') {
            if (!(Array.isArray(region[k]) && region[k].length === 2 && region[k].every((c)=>isWholeList(c, 2) && c.every((v)=>v <= 20)))) region[k] = base.tech;
        } else if (k === 'clan') {
            if (![
                -1,
                0,
                1
            ].includes(region[k])) region[k] = [
                -1,
                0,
                1
            ].includes(spare?.clan) ? spare.clan : -1;
        } else if (!count(region[k])) region[k] = whole(region[k], spare?.[k]);
    }
    if (region.given !== undefined && !count(region.given)) region.given = whole(region.given);
    for (const k of [
        'golpe',
        'queda',
        'reparo'
    ])if (region[k] !== undefined && !count(region[k])) delete region[k];
    region.talents = region.talents.map((v)=>Math.min(v, talentLimit(b)));
    region.breach = Math.min(region.breach, 100 * b.levels[12]);
    b.region = region;
    if (!Array.isArray(b.mail)) {
        b.mail = [];
        note('mail');
    }
    const mail = b.mail.filter(validMail);
    if (mail.length !== b.mail.length) {
        b.mail = mail;
        note('correio');
    }
    if (!Array.isArray(b.ledger) || b.ledger.some((x)=>!x || typeof x !== 'object' || !Array.isArray(x.d))) {
        b.ledger = Array.isArray(b.ledger) ? b.ledger.filter((x)=>x && typeof x === 'object' && Array.isArray(x.d)) : [];
        note('extrato');
    }
    if (!Array.isArray(b.fav) || !b.fav.every(point)) {
        b.fav = Array.isArray(b.fav) ? b.fav.filter(point) : [];
        note('favoritos');
    }
    if (!b.used || typeof b.used !== 'object') {
        b.used = {};
        note('used');
    }
    if (!Array.isArray(b.jobs)) {
        b.jobs = [];
        note('jobs');
    }
    const jobs = [], queues = new Set(), ids = new Set(), building = new Set(), seen = new Set();
    for (const j of b.jobs){
        if (!j || typeof j !== 'object') {
            note('fila ?');
            continue;
        }
        for (const k of [
            'start',
            'end',
            'id'
        ])if (typeof j[k] === 'string' && count(Number(j[k]))) {
            j[k] = Number(j[k]);
            note('fila ' + k);
        }
        for (const k of [
            'a',
            'cost',
            'loot',
            'wounds',
            'guard',
            'loss',
            'original'
        ])if (Array.isArray(j[k]) && j[k].length === 4 && !isWholeList(j[k], 4)) {
            j[k] = wholeList(j[k], 4);
            note('fila ' + k);
        }
        const content = jobContent(j);
        if (seen.has(content)) {
            note('fila repetida');
            continue;
        }
        seen.add(content);
        if (!count(j.id) || ids.has(j.id)) {
            j.id = b.jobs.reduce((n, x)=>count(x?.id) ? Math.max(n, x.id) : n, b.id) + 1;
            note('fila id');
        }
        if (count(j.end) && j.end < b.t) {
            j.end = b.t;
            if (j.start > j.end) j.start = j.end;
            note('prazo');
        }
        let ok = validRecord(j) && jobKinds.includes(j.kind) && isWholeList(j.cost, 4) && !queues.has(j.q) && j.end >= j.start && (j.kind === 'train' ? j.q === 'train' + j.i : j.kind === 'build' ? [
            'build',
            'build2',
            'build3'
        ].slice(0, buildLimit(b)).includes(j.q) && !building.has(j.i) : j.kind === 'tech' || j.kind === 'heal' ? j.q === j.kind : j.kind === 'forge' ? j.q === 'forge' && validForge(j) : j.kind === 'trap' ? j.q === 'trap' && Number.isSafeInteger(j.n) && j.n > 0 : officers.includes(j.q));
        if (ok && j.kind === 'build') ok = j.demolition ? b.levels[j.i] === j.from && j.from > 0 : b.levels[j.i] < MAX_LEVEL && (!j.i || b.levels[j.i] < b.levels[0]);
        if (!ok) {
            discardJob(w, b, j);
            note('fila ' + (j.kind || '?'));
            continue;
        }
        queues.add(j.q);
        ids.add(j.id);
        if (j.kind === 'build') building.add(j.i);
        b.id = Math.max(b.id, j.id);
        jobs.push(j);
    }
    b.jobs = jobs;
    cacaRepara(b, bk, note);
    if (repairAgenda(b)) note('agenda');
    if (repairLayout(b)) note('layout');
    const e = b.estates && typeof b.estates === 'object' ? b.estates : structuredClone(bk?.estates || estates());
    const keep = (k, f)=>{
        if (!Array.isArray(e[k])) {
            e[k] = [];
            note(k);
        } else if (!e[k].every(f)) {
            e[k] = e[k].filter(f);
            note(k);
        }
    };
    keep('lands', (d)=>d && point(d.p) && tile(d.p).k === 5 && count(d.since) && count(d.rank) && d.rank <= 3);
    keep('requests', (m)=>m && count(m.end) && count(m.id));
    keep('notices', (m)=>m && point(m.p) && count(m.t) && typeof m.kind === 'string');
    if (!isWholeList(e.tributes, 4)) {
        e.tributes = wholeList(e.tributes, 4, bk?.estates?.tributes);
        note('tributos');
    }
    for (const k of [
        'honor',
        'taken'
    ])if (!count(e[k])) {
        e[k] = whole(e[k], bk?.estates?.[k]);
        note(k);
    }
    if (e.treaty && !(point(e.treaty.p) && count(e.treaty.until))) {
        e.treaty = null;
        note('pacto');
    }
    b.estates = e;
}
function repairCup(b, notes) {
    let ok = false;
    try {
        ok = validImperial(b) && cupShape(b.cup) && b.cup.start <= b.t;
    } catch  {}
    if (ok && towersShape(b.cup.towers)) return;
    const c = b.cup && typeof b.cup === 'object' ? b.cup : season(b.t), id = (i)=>Number.isInteger(i) && i >= 0 && i < 13;
    c.start = Math.min(whole(c.start, b.t), b.t);
    c.entries = Array.isArray(c.entries) ? [
        ...new Set(c.entries.filter(id))
    ] : [];
    c.attempts = Array.isArray(c.attempts) ? c.attempts.filter((i)=>id(i) && c.entries.includes(i)) : [];
    c.totals = wholeList(c.totals, 13);
    c.lastDispatch = wholeList(c.lastDispatch, 13).map((v)=>Math.min(v, b.t));
    c.events = Array.isArray(c.events) ? c.events.filter((e)=>e && imperialEventTypes.includes(e.type) && id(e.actor) && (id(e.other) || e.other === -1) && count(e.t) && e.t >= c.start && e.t <= b.t && (e.post === undefined || e.post === 1 || e.post === 2)).slice(-40) : [];
    for (const k of [
        'owner',
        'winner'
    ])if (!(id(c[k]) || c[k] === -1)) c[k] = -1;
    if (!count(c.since)) c.since = whole(c.since);
    if (!towersShape(c.towers)) c.towers = towerState().map((t, p)=>({
            owner: Number.isInteger(c.towers?.[p]?.owner) && c.towers[p].owner >= -1 && c.towers[p].owner <= 12 ? c.towers[p].owner : -1,
            since: whole(c.towers?.[p]?.since, c.since)
        }));
    b.cup = c;
    b.imperialHistory = Array.isArray(b.imperialHistory) ? b.imperialHistory.filter((h)=>h && count(h.start) && h.start <= b.t && (id(h.winner) || h.winner === -1) && Array.isArray(h.entries) && new Set(h.entries).size === h.entries.length && h.entries.every(id) && isWholeList(h.totals, 13)).filter((h, i, all)=>all.findIndex((x)=>x.start === h.start) === i).slice(0, imperialHistoryLimit) : [];
    try {
        if (!validImperial(b)) throw 0;
    } catch  {
        b.cup = season(b.t);
        b.imperialHistory = [];
    }
    notes.push('torneio');
}
const towersShape = (t)=>t === undefined || Array.isArray(t) && t.length === 2 && [
        0,
        1
    ].every((p)=>t[p] && count(t[p].since) && Number.isInteger(t[p].owner) && t[p].owner >= -1 && t[p].owner <= 12);
const cupShape = (c)=>!!c && count(c.start) && Array.isArray(c.entries) && Array.isArray(c.attempts) && isWholeList(c.totals, 13) && [
        c.owner,
        c.winner,
        ...c.entries,
        ...c.attempts
    ].every((i)=>Number.isInteger(i) && i >= -1 && i <= 12);
function repairSave(original, backup = null) {
    try {
        const w = structuredClone(original), notes = [];
        if (!w || typeof w !== 'object' || !Array.isArray(w.bots)) return null;
        const spare = backup && Array.isArray(backup.bots) ? backup : null;
        if (w.bots.length !== 12) {
            w.bots = Array.from({
                length: 12
            }, (_, i)=>w.bots[i] || structuredClone(spare?.bots[i]) || null);
            notes.push('lista de rivais');
        }
        if (!count(w.t)) {
            const known = [
                spare?.t,
                ...w.bots.map((b)=>b?.t)
            ].filter(count);
            if (!known.length) return null;
            w.t = Math.max(...known);
            notes.push('relógio');
        }
        for (const [k, v] of [
            [
                'schema',
                3
            ],
            [
                'mapRevision',
                mapRevision
            ],
            [
                'economyRevision',
                ECONOMY.revision
            ]
        ])for (const b of [
            w,
            ...w.bots
        ])if (b && b[k] !== v && (b === w || b[k] !== undefined)) {
            b[k] = v;
            notes.push(k);
        }
        if (!point(w.base) || capitalDistrict(w.base)) {
            w.base = home.slice();
            notes.push('base');
        }
        if (w.seat !== undefined && w.seat !== -1) {
            w.seat = -1;
            notes.push('identidade');
        }
        const fresh = (i)=>{
            const b = initial(w.t);
            b.base = seats[i].slice();
            b.seat = i;
            b.pioneer = w.pioneer;
            b.region.clan = i % 2;
            b.region.shield = 0;
            b.next = w.t + (i + 1) * 30000;
            return b;
        };
        const taken = new Set([
            String(w.base)
        ]);
        const freeNear = (origem, usados)=>{
            for(let r = 0; r < size; r++)for(let dx = -r; dx <= r; dx++)for(let dy = -r; dy <= r; dy++){
                const p = [
                    origem[0] + dx,
                    origem[1] + dy
                ];
                if (Math.max(Math.abs(dx), Math.abs(dy)) === r && !usados.has(String(p)) && inRealm(p) && !capitalDistrict(p)) return p;
            }
            return origem.slice();
        };
        const fix = (b, i)=>{
            if (b.seat !== undefined && b.seat !== i) {
                b.seat = i;
                notes.push('identidade do rival');
            }
            if (!point(b.base) || capitalDistrict(b.base) || taken.has(String(b.base))) {
                b.base = freeNear(seats[i], taken);
                notes.push('base do rival');
            }
            taken.add(String(b.base));
            if (!count(b.t) || b.t > w.t) {
                b.t = Math.min(whole(b.t, w.t), w.t);
                notes.push('relógio do rival');
            }
            repairGovernor(w, b, notes, spare?.bots[i]);
            repairCup(b, notes);
            if (!count(b.next) || b.next <= b.t) b.next = b.t + 1;
            let court = false;
            try {
                court = validCourt(b, true);
            } catch  {}
            if (!court) {
                b.court = courtState();
                b.royalRole = -1;
                notes.push('corte');
            }
            check(valid(b, true), 'SAVE');
            return b;
        };
        w.bots = w.bots.map((b, i)=>{
            for (const [source, label] of [
                [
                    b,
                    ''
                ],
                [
                    spare?.bots[i],
                    'rival ' + i + ' da cópia anterior'
                ]
            ])if (source) try {
                const x = fix(structuredClone(source), i);
                if (label) notes.push(label);
                return x;
            } catch  {}
            notes.push('rival ' + i + ' reiniciado');
            return fresh(i);
        });
        repairGovernor(w, w, notes, spare);
        repairCup(w, notes);
        if (w.veins !== undefined) {
            if (!w.veins || typeof w.veins !== 'object') {
                delete w.veins;
                notes.push('jazidas');
            } else for (const [k, n] of Object.entries(w.veins))if (!(count(n?.left) && count(n.t))) {
                delete w.veins[k];
                notes.push('jazida');
            }
        }
        if (!validCacadas(w)) {
            delete w.cacadas;
            notes.push('caçadas do reino');
        }
        if (w.goals !== undefined && !(Array.isArray(w.goals) && w.goals.length === GOALS.length && w.goals.every((n, i)=>Number.isInteger(n) && n >= 0 && n <= GOALS[i].passos.length))) {
            delete w.goals;
            notes.push('metas');
        }
        const guarda = (i, post)=>governors(w)[i]?.jobs.some((j)=>j.action === 'capital' && j.kind === 'hold' && (j.post || 0) === post);
        if (w.cup?.owner >= 0 && !guarda(w.cup.owner, 0)) {
            w.cup.owner = -1;
            notes.push('torneio');
        }
        w.cup?.towers?.forEach((t, p)=>{
            if (t.owner >= 0 && !guarda(t.owner, p + 1)) {
                t.owner = -1;
                notes.push('torneio');
            }
        });
        let court = false;
        try {
            court = validCourt(w, false);
        } catch  {}
        if (!court) {
            w.court = courtState();
            for (const b of [
                w,
                ...w.bots
            ])b.royalRole = -1;
            notes.push('corte');
        }
        let audit = false;
        try {
            audit = validAudit(w);
        } catch  {}
        if (!audit) {
            w.audit = Array.isArray(w.audit) ? w.audit.filter((x)=>validAudit({
                    audit: [
                        x
                    ]
                })) : [];
            notes.push('auditoria');
        }
        let alianca = false;
        try {
            alianca = validAlliances(w);
        } catch  {}
        if (!alianca) {
            delete w.alliances;
            for (const b of [
                w,
                ...w.bots
            ])if (![
                -1,
                0,
                1
            ].includes(b.region.clan)) b.region.clan = -1;
            notes.push('alianças');
        }
        ensureAlliances(w);
        syncAlliance(w);
        if (w.story !== undefined && !validStory(w.story)) {
            w.story = storyRepair(spare?.story);
            notes.push('narrativa');
        }
        if (w.perfil !== undefined && !validPerfil(w.perfil)) {
            w.perfil = perfilRepair(w.perfil, spare?.perfil);
            notes.push('perfil');
        }
        if (w.cityName !== undefined && typeof w.cityName !== 'string') {
            delete w.cityName;
            notes.push('nome do reino');
        }
        if (w.vip !== undefined && !validVip(w.vip)) {
            const c = {
                t: w.t,
                story: spare?.story,
                vip: structuredClone(spare?.vip)
            };
            vipMigrar(c);
            w.vip = validVip(c.vip) ? c.vip : {
                versao: VIP_VERSAO,
                pontos: 0,
                ativoAte: 0,
                hist: [],
                concessoes: {
                    inicial: 1
                },
                pacote: true
            };
            w.vip.concessoes.presenca = Math.max(w.vip.concessoes.presenca ?? -1, periodDay(w.t));
            notes.push('vip');
        }
        if (w.post !== undefined && !validPost(w.post)) {
            const antiga = Array.isArray(w.post) ? null : spare?.post;
            w.post = (Array.isArray(w.post) ? w.post : Array.isArray(antiga) ? antiga.map((m)=>({
                    ...m,
                    resgatado: true
                })) : []).filter((m, i, all)=>validMensagem(m) && all.findIndex((x)=>x?.id === m.id) === i);
            notes.push('correio');
        }
        if (w.avisoEscudo !== undefined && !Number.isSafeInteger(w.avisoEscudo)) delete w.avisoEscudo;
        for (const b of w.bots)if (!b.human) {
            delete b.story;
            delete b.perfil;
            delete b.vip;
            delete b.post;
            delete b.avisoEscudo;
        }
        return valid(w) ? {
            world: w,
            notes
        } : null;
    } catch  {
        return null;
    }
}
const PERFIL_VERSAO = 1;
const PERFIL_LIMITES = {
    nome: [
        3,
        18
    ],
    reino: [
        3,
        20
    ],
    descricao: 90,
    destaques: 3,
    idadeMaxima: 120,
    idadeSocial: 13,
    idadeAdulta: 18
};
const PERFIL_REQ = {
    castelo: {
        valor: (s)=>s.levels[0],
        texto: (n)=>'Castelo no nível ' + n
    },
    senhor: {
        valor: (s)=>lordLevel(s),
        texto: (n)=>'Governante no nível ' + n
    },
    vitoria: {
        valor: (s)=>+!!s.won,
        texto: ()=>'Vencer o primeiro acampamento'
    },
    soldados: {
        valor: (s)=>s.trained,
        texto: (n)=>'Treinar ' + n.toLocaleString('pt-BR') + ' soldados de infantaria'
    },
    curados: {
        valor: (s)=>s.healed,
        texto: (n)=>'Curar ' + n + ' feridos'
    },
    estudos: {
        valor: (s)=>sum(s.tech),
        texto: (n)=>n + ' níveis de pesquisa'
    },
    marchas: {
        valor: (s)=>s.region.dispatches,
        texto: (n)=>n > 1 ? 'Enviar ' + n + ' marchas' : 'Enviar a primeira marcha'
    },
    muralha: {
        valor: (s)=>s.levels[12],
        texto: (n)=>'Muralha no nível ' + n
    },
    alianca: {
        valor: (s)=>+(s.region.clan >= 0),
        texto: ()=>'Participar de uma aliança'
    },
    capital: {
        valor: (s)=>(s.imperialHistory || []).filter((h)=>h.winner === 0).length,
        texto: ()=>'Vencer a disputa da capital'
    },
    cacadas: {
        valor: (s)=>cacaTotal(s),
        texto: (n)=>n > 1 ? 'Vencer ' + n + ' caçadas' : 'Vencer a primeira caçada'
    },
    bestiario: {
        valor: (s)=>Object.keys(s.caca?.abates || {}).length,
        texto: (n)=>'Vencer ' + n + ' espécies do bestiário'
    },
    gigante: {
        valor: (s)=>s.caca?.abates?.gigante || 0,
        texto: ()=>'Ajudar a derrubar o Gigante de granito'
    },
    reicinzas: {
        valor: (s)=>s.caca?.abates?.rei || 0,
        texto: ()=>'Ajudar a derrubar o Rei das Cinzas'
    },
    evento: {
        valor: ()=>0,
        texto: ()=>'Recompensa de evento'
    },
    temporada: {
        valor: ()=>0,
        texto: ()=>'Recompensa de temporada'
    }
};
const PERFIL_ITEM = (id, nome, extra = {}, req = null)=>({
        id,
        nome,
        req,
        ...extra
    });
const PERFIL = {
    retratos: [
        PERFIL_ITEM('alda', 'Dama do manto azul', {
            personagem: 'f',
            arte: 'portrait_alda'
        }),
        PERFIL_ITEM('iara', 'Senhora do manto verde', {
            personagem: 'f',
            arte: 'portrait_iara'
        }),
        PERFIL_ITEM('maura', 'Castelã ruiva', {
            personagem: 'f',
            arte: 'portrait_maura'
        }),
        PERFIL_ITEM('cora', 'Regente do capuz ocre', {
            personagem: 'f',
            arte: 'portrait_cora'
        }),
        PERFIL_ITEM('nara', 'Soberana das tranças', {
            personagem: 'f',
            arte: 'portrait_nara'
        }),
        PERFIL_ITEM('elisa', 'Herdeira de veludo', {
            personagem: 'f',
            arte: 'portrait_elisa'
        }),
        PERFIL_ITEM('governador', 'Senhor da coroa', {
            personagem: 'm',
            arte: 'hero_governor'
        }),
        PERFIL_ITEM('rui', 'Cavaleiro de malha', {
            personagem: 'm',
            arte: 'portrait_rui'
        }),
        PERFIL_ITEM('raul', 'Veterano da cicatriz', {
            personagem: 'm',
            arte: 'portrait_raul'
        }),
        PERFIL_ITEM('enzo', 'Lorde da armadura negra', {
            personagem: 'm',
            arte: 'portrait_enzo'
        }),
        PERFIL_ITEM('gil', 'Mestre encapuzado', {
            personagem: 'm',
            arte: 'portrait_gil'
        }),
        PERFIL_ITEM('bento', 'Barão do manto rubro', {
            personagem: 'm',
            arte: 'portrait_bento'
        }),
        PERFIL_ITEM('rainha', 'Rainha das estrelas', {
            personagem: 'f',
            arte: 'governante_f1'
        }),
        PERFIL_ITEM('matriarca', 'Matriarca do Norte', {
            personagem: 'f',
            arte: 'governante_f2'
        }),
        PERFIL_ITEM('maritima', 'Senhora das marés', {
            personagem: 'f',
            arte: 'governante_f3'
        }),
        PERFIL_ITEM('princesa', 'Princesa do véu dourado', {
            personagem: 'f',
            arte: 'governante_f4'
        }),
        PERFIL_ITEM('loba', 'Loba da serra', {
            personagem: 'f',
            arte: 'governante_f5'
        }),
        PERFIL_ITEM('capita', 'Capitã de aço', {
            personagem: 'f',
            arte: 'governante_f6'
        }),
        PERFIL_ITEM('guardiao', 'Guardião do manto ocre', {
            personagem: 'm',
            arte: 'governante_m1'
        }),
        PERFIL_ITEM('velhorei', 'Velho rei coroado', {
            personagem: 'm',
            arte: 'governante_m2'
        }),
        PERFIL_ITEM('mestre', 'Mestre das lâminas', {
            personagem: 'm',
            arte: 'governante_m3'
        }),
        PERFIL_ITEM('emir', 'Emir do turbante rubro', {
            personagem: 'm',
            arte: 'governante_m4'
        }),
        PERFIL_ITEM('jarl', 'Jarl das neves', {
            personagem: 'm',
            arte: 'governante_m5'
        }),
        PERFIL_ITEM('campeao', 'Campeão do torneio', {
            personagem: 'm',
            arte: 'governante_m6'
        })
    ],
    formas: [
        PERFIL_ITEM('gotico', 'Gótico'),
        PERFIL_ITEM('iberico', 'Ibérico'),
        PERFIL_ITEM('torneio', 'Torneio'),
        PERFIL_ITEM('redondo', 'Broquel')
    ],
    divisoes: [
        PERFIL_ITEM('pleno', 'Pleno'),
        PERFIL_ITEM('partido', 'Partido'),
        PERFIL_ITEM('cortado', 'Cortado'),
        PERFIL_ITEM('esquartelado', 'Esquartelado'),
        PERFIL_ITEM('banda', 'Banda'),
        PERFIL_ITEM('chevron', 'Asna')
    ],
    simbolos: [
        PERFIL_ITEM('leao', 'Leão'),
        PERFIL_ITEM('aguia', 'Águia'),
        PERFIL_ITEM('lobo', 'Lobo'),
        PERFIL_ITEM('cervo', 'Cervo'),
        PERFIL_ITEM('espada', 'Espada'),
        PERFIL_ITEM('torre', 'Torre'),
        PERFIL_ITEM('coroa', 'Coroa'),
        PERFIL_ITEM('arvore', 'Árvore'),
        PERFIL_ITEM('lis', 'Flor-de-lis', {}, {
            tipo: 'castelo',
            n: 6
        }),
        PERFIL_ITEM('sol', 'Sol', {}, {
            tipo: 'estudos',
            n: 10
        })
    ],
    cores: [
        PERFIL_ITEM('goles', 'Vermelho', {
            hex: '#8c1f22',
            claro: false
        }),
        PERFIL_ITEM('blau', 'Azul', {
            hex: '#1f4a86',
            claro: false
        }),
        PERFIL_ITEM('sinople', 'Verde', {
            hex: '#23603b',
            claro: false
        }),
        PERFIL_ITEM('purpura', 'Púrpura', {
            hex: '#5a2a6e',
            claro: false
        }),
        PERFIL_ITEM('sable', 'Negro', {
            hex: '#24262b',
            claro: false
        }),
        PERFIL_ITEM('vinho', 'Vinho', {
            hex: '#54182a',
            claro: false
        }),
        PERFIL_ITEM('petroleo', 'Petróleo', {
            hex: '#155a63',
            claro: false
        }),
        PERFIL_ITEM('ouro', 'Ouro', {
            hex: '#d6a63c',
            claro: true
        }),
        PERFIL_ITEM('prata', 'Prata', {
            hex: '#cfd3d6',
            claro: true
        }),
        PERFIL_ITEM('marfim', 'Marfim', {
            hex: '#e4d3ad',
            claro: true
        }),
        PERFIL_ITEM('cobre', 'Cobre', {
            hex: '#b86a35',
            claro: true
        })
    ],
    ornamentos: [
        PERFIL_ITEM('nenhum', 'Nenhum'),
        PERFIL_ITEM('faixa', 'Faixa'),
        PERFIL_ITEM('espadas', 'Espadas cruzadas', {}, {
            tipo: 'vitoria',
            n: 1
        }),
        PERFIL_ITEM('louros', 'Louros', {}, {
            tipo: 'soldados',
            n: 100
        }),
        PERFIL_ITEM('coroa', 'Coroa', {}, {
            tipo: 'castelo',
            n: 10
        })
    ],
    estandartes: [
        PERFIL_ITEM('reto', 'Reto'),
        PERFIL_ITEM('cauda', 'Cauda de andorinha'),
        PERFIL_ITEM('ponta', 'Flâmula')
    ],
    molduras: [
        PERFIL_ITEM('ferro', 'Ferro forjado'),
        PERFIL_ITEM('bronze', 'Bronze'),
        PERFIL_ITEM('prata', 'Prata lavrada', {}, {
            tipo: 'castelo',
            n: 5
        }),
        PERFIL_ITEM('louros', 'Louros da vitória', {}, {
            tipo: 'vitoria',
            n: 1
        }),
        PERFIL_ITEM('ouro', 'Ouro senhorial', {}, {
            tipo: 'senhor',
            n: 10
        }),
        PERFIL_ITEM('imperial', 'Imperial', {}, {
            tipo: 'capital',
            n: 1
        })
    ],
    titulos: [
        PERFIL_ITEM('nenhum', 'Sem título'),
        PERFIL_ITEM('restaurador', '{Restaurador|Restauradora} do vale', {
            arte: 'titulo_restaurador'
        }, {
            tipo: 'castelo',
            n: 3
        }),
        PERFIL_ITEM('castelao', '{Castelão|Castelã}', {
            arte: 'titulo_castelao'
        }, {
            tipo: 'castelo',
            n: 5
        }),
        PERFIL_ITEM('desbravador', '{Desbravador|Desbravadora} das estradas', {
            arte: 'titulo_desbravador'
        }, {
            tipo: 'marchas',
            n: 25
        }),
        PERFIL_ITEM('patrono', '{Patrono|Patrona} dos sábios', {
            arte: 'titulo_patrono'
        }, {
            tipo: 'estudos',
            n: 10
        }),
        PERFIL_ITEM('marechal', '{Marechal|Marechala} de campo', {
            arte: 'titulo_marechal'
        }, {
            tipo: 'soldados',
            n: 1000
        }),
        PERFIL_ITEM('conde', '{Conde|Condessa} do vale', {
            arte: 'titulo_conde'
        }, {
            tipo: 'castelo',
            n: 10
        }),
        PERFIL_ITEM('duque', '{Duque|Duquesa} da fronteira', {
            arte: 'titulo_duque'
        }, {
            tipo: 'castelo',
            n: 20
        }),
        PERFIL_ITEM('cacador', '{Caçador|Caçadora} dos ermos', {
            arte: 'medal_caca'
        }, {
            tipo: 'cacadas',
            n: 100
        }),
        PERFIL_ITEM('quebramontanhas', '{Quebrador|Quebradora} de montanhas', {
            arte: 'gigante'
        }, {
            tipo: 'gigante',
            n: 1
        }),
        PERFIL_ITEM('coroado', '{Portador|Portadora} da Coroa de Ferro', {
            arte: 'titulo_coroado'
        }, {
            tipo: 'capital',
            n: 1
        })
    ],
    conquistas: [
        PERFIL_ITEM('fundacao', 'Primeira pedra', {
            arte: 'conquista_fundacao'
        }, {
            tipo: 'castelo',
            n: 2
        }),
        PERFIL_ITEM('estrada', 'Primeira marcha', {
            arte: 'conquista_estrada'
        }, {
            tipo: 'marchas',
            n: 1
        }),
        PERFIL_ITEM('vitoria', 'Primeira vitória', {
            arte: 'conquista_vitoria'
        }, {
            tipo: 'vitoria',
            n: 1
        }),
        PERFIL_ITEM('juramento', 'Juramento de aliança', {
            arte: 'conquista_juramento'
        }, {
            tipo: 'alianca',
            n: 1
        }),
        PERFIL_ITEM('hoste', 'Cem espadas', {
            arte: 'conquista_hoste'
        }, {
            tipo: 'soldados',
            n: 100
        }),
        PERFIL_ITEM('misericordia', 'Cuidar dos feridos', {
            arte: 'conquista_misericordia'
        }, {
            tipo: 'curados',
            n: 25
        }),
        PERFIL_ITEM('saber', 'Portas da Academia', {
            arte: 'conquista_saber'
        }, {
            tipo: 'estudos',
            n: 5
        }),
        PERFIL_ITEM('baluarte', 'Muralha firme', {
            arte: 'conquista_baluarte'
        }, {
            tipo: 'muralha',
            n: 8
        }),
        PERFIL_ITEM('burgo', 'Era do burgo', {
            arte: 'conquista_burgo'
        }, {
            tipo: 'castelo',
            n: 10
        }),
        PERFIL_ITEM('rastro', 'Primeiro rastro', {
            arte: 'medal_caca'
        }, {
            tipo: 'cacadas',
            n: 1
        }),
        PERFIL_ITEM('batida', 'Cinquenta rastros', {
            arte: 'medal_ataque'
        }, {
            tipo: 'cacadas',
            n: 50
        }),
        PERFIL_ITEM('naturalista', 'Livro das criaturas', {
            arte: 'fera_lobo'
        }, {
            tipo: 'bestiario',
            n: 6
        }),
        PERFIL_ITEM('granito', 'Pele de granito', {
            arte: 'gigante'
        }, {
            tipo: 'gigante',
            n: 1
        }),
        PERFIL_ITEM('cinzas', 'Queda do Rei das Cinzas', {
            arte: 'rei_orc'
        }, {
            tipo: 'reicinzas',
            n: 1
        }),
        PERFIL_ITEM('capital', 'A Coroa de Ferro', {
            arte: 'conquista_capital'
        }, {
            tipo: 'capital',
            n: 1
        })
    ],
    estilos: [
        PERFIL_ITEM('conquistador', 'Conquistador', {
            lema: 'O vale pertence a quem o defende de pé.',
            texto: 'Prefere tropas prontas e campo aberto.',
            ordens: [
                {
                    texto: 'Exército com 150 soldados',
                    alvo: 150,
                    valor: (s)=>sum(s.army),
                    ir: 'treinar'
                },
                {
                    texto: 'Acampamentos e marchas: 10 saídas',
                    alvo: 10,
                    valor: (s)=>s.region.dispatches,
                    ir: 'mapa'
                },
                {
                    texto: 'Quartel no nível 5',
                    alvo: 5,
                    valor: (s)=>s.levels[2],
                    ir: 'lote:2'
                }
            ]
        }),
        PERFIL_ITEM('guardiao', 'Guardião', {
            lema: 'Nenhum portão cai enquanto alguém vigia.',
            texto: 'Prefere muralha alta e povo seguro.',
            ordens: [
                {
                    texto: 'Muralha no nível 5',
                    alvo: 5,
                    valor: (s)=>s.levels[12],
                    ir: 'lote:12'
                },
                {
                    texto: 'Hospital no nível 3',
                    alvo: 3,
                    valor: (s)=>s.levels[3],
                    ir: 'lote:3'
                },
                {
                    texto: '20 armadilhas prontas',
                    alvo: 20,
                    valor: (s)=>s.traps,
                    ir: 'lote:12'
                }
            ]
        }),
        PERFIL_ITEM('mercador', 'Mercador', {
            lema: 'Celeiro cheio vence inverno e cerco.',
            texto: 'Prefere produção forte e estoque folgado.',
            ordens: [
                {
                    texto: 'Serraria no nível 5',
                    alvo: 5,
                    valor: (s)=>s.levels[1],
                    ir: 'lote:1'
                },
                {
                    texto: 'Fazenda no nível 5',
                    alvo: 5,
                    valor: (s)=>s.levels[5],
                    ir: 'lote:5'
                },
                {
                    texto: '5 mil de madeira em estoque',
                    alvo: 5000,
                    valor: (s)=>s.r[0],
                    ir: 'recursos'
                }
            ]
        }),
        PERFIL_ITEM('diplomata', 'Diplomata', {
            lema: 'Uma palavra cumprida vale dez lanças.',
            texto: 'Prefere alianças e acordos.',
            ordens: [
                {
                    texto: 'Participar de uma aliança',
                    alvo: 1,
                    valor: (s)=>+(s.region.clan >= 0),
                    ir: 'alianca'
                },
                {
                    texto: 'Embaixada construída',
                    alvo: 1,
                    valor: (s)=>s.levels[14],
                    ir: 'lote:14'
                },
                {
                    texto: 'Castelo no nível 8',
                    alvo: 8,
                    valor: (s)=>s.levels[0],
                    ir: 'lote:0'
                }
            ]
        }),
        PERFIL_ITEM('estrategista', 'Estrategista', {
            lema: 'A batalha se ganha na mesa de mapas.',
            texto: 'Prefere pesquisa e tropas variadas.',
            ordens: [
                {
                    texto: 'Academia construída',
                    alvo: 1,
                    valor: (s)=>s.levels[8],
                    ir: 'lote:8'
                },
                {
                    texto: '3 níveis de pesquisa',
                    alvo: 3,
                    valor: (s)=>sum(s.tech),
                    ir: 'pesquisa'
                },
                {
                    texto: 'Dois tipos de tropa',
                    alvo: 2,
                    valor: (s)=>s.army.filter((n)=>n > 0).length,
                    ir: 'treinar'
                }
            ]
        }),
        PERFIL_ITEM('explorador', 'Explorador', {
            lema: 'Mapa em branco é convite.',
            texto: 'Prefere colunas na estrada e novas terras.',
            ordens: [
                {
                    texto: '5 marchas enviadas',
                    alvo: 5,
                    valor: (s)=>s.region.dispatches,
                    ir: 'mapa'
                },
                {
                    texto: 'Primeiro acampamento vencido',
                    alvo: 1,
                    valor: (s)=>+!!s.won,
                    ir: 'mapa'
                },
                {
                    texto: '3 lugares favoritos no mapa',
                    alvo: 3,
                    valor: (s)=>s.fav.length,
                    ir: 'mapa'
                }
            ]
        }),
        PERFIL_ITEM('construtor', 'Construtor', {
            lema: 'Pedra bem assentada dura mais que reis.',
            texto: 'Prefere ver a cidade crescer.',
            ordens: [
                {
                    texto: 'Soma de 25 níveis de construção',
                    alvo: 25,
                    valor: (s)=>sum(s.levels),
                    ir: 'construir'
                },
                {
                    texto: 'Castelo no nível 5',
                    alvo: 5,
                    valor: (s)=>s.levels[0],
                    ir: 'lote:0'
                },
                {
                    texto: 'Dez construções de pé',
                    alvo: 10,
                    valor: (s)=>s.levels.filter((n)=>n > 0).length,
                    ir: 'construir'
                }
            ]
        })
    ]
};
const BRASAO_PADRAO = {
    forma: 'gotico',
    divisao: 'pleno',
    simbolo: 'coroa',
    cor1: 'goles',
    cor2: 'ouro',
    ornamento: 'nenhum',
    estandarte: 'cauda'
};
const BRASAO_CAMPOS = {
    forma: 'formas',
    divisao: 'divisoes',
    simbolo: 'simbolos',
    cor1: 'cores',
    cor2: 'cores',
    ornamento: 'ornamentos',
    estandarte: 'estandartes'
};
const PERFIL_FAIXAS = [
    'nd',
    'menor13',
    '13a17',
    'adulto'
];
const perfilItem = (grupo, id)=>PERFIL[grupo].find((x)=>x.id === id);
const perfilChave = (grupo, id)=>grupo + ':' + id;
function perfilLiberado(s, grupo, item) {
    return !item.req || (s.perfil?.desbloqueios || []).includes(perfilChave(grupo, item.id)) || PERFIL_REQ[item.req.tipo].valor(s) >= item.req.n;
}
const perfilTextoReq = (item)=>item.req ? PERFIL_REQ[item.req.tipo].texto(item.req.n) : 'Disponível desde o início';
const perfilResumo = (t)=>{
    let h = 2166136261;
    for(let i = 0; i < t.length; i++)h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0;
    return h;
};
const NOMES_BARRADOS = new Set([
    68726703,
    448852510,
    464706525,
    530301816,
    562353425,
    641486548,
    819805123,
    825071621,
    943661769,
    1007568896,
    1047407909,
    1242455562,
    1277788517,
    1418208120,
    1535979800,
    1613951685,
    1633526216,
    1698156692,
    1702699262,
    1750095183,
    1784027501,
    1825958011,
    2090526271,
    2119365752,
    2123226675,
    2154276371,
    2204273493,
    2206182249,
    2228707569,
    2279489446,
    2283036957,
    2356900980,
    2361741486,
    2389163037,
    2430874549,
    2444789715,
    2523928442,
    2562532229,
    2571441072,
    2618999422,
    2645720917,
    2679453010,
    2776528240,
    2824268595,
    2844969038,
    2884191896,
    3104104341,
    3104482549,
    3113704797,
    3114006918,
    3168946342,
    3330427572,
    3370398128,
    3421054578,
    3510611045,
    3642782465,
    3657011761,
    3739672974,
    3743212698,
    3758695880,
    3765703602,
    3779569730,
    3866578250,
    3873811249,
    3881725479,
    3974777505,
    4195943655,
    4292307151
]);
const NOMES_RESERVADOS = [
    'admin',
    'administrador',
    'administradora',
    'moderador',
    'moderadora',
    'suporte',
    'sistema',
    'oficial',
    'coroasdeferro',
    'aldric',
    'siraldric',
    'equipe'
];
const TROCAS = {
    '0': 'o',
    '1': 'i',
    '3': 'e',
    '4': 'a',
    '5': 's',
    '7': 't'
};
const nomeSimples = (t)=>t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[013457]/g, (c)=>TROCAS[c]).replace(/(.)\1+/g, '$1');
const nomeLimpo = (t)=>String(t ?? '').normalize('NFC').replace(/[\u2018\u2019\u00b4`]/g, "'").replace(/[\s\u00a0]+/g, ' ').trim();
function nomeRecusado(valor, campo) {
    const t = nomeLimpo(valor), [min, max] = PERFIL_LIMITES[campo], n = [
        ...t
    ].length;
    if (!n) return 'vazio';
    if (n < min) return 'curto';
    if (n > max) return 'longo';
    if (!/^[\p{L}][\p{L}\p{M}0-9' -]*$/u.test(t) || /[' -]{2}/.test(t) || /[' -]$/.test(t)) return 'caracteres';
    if ((t.match(/[0-9]/g) || []).length > 3) return 'numeros';
    if (/(.)\1{3}/iu.test(t)) return 'repetido';
    const partes = t.split(/[' -]/).map(nomeSimples), junto = nomeSimples(t.replace(/[' -]/g, ''));
    if ([
        junto,
        ...partes
    ].some((p)=>NOMES_RESERVADOS.some((r)=>nomeSimples(r) === p))) return 'reservado';
    if ([
        junto,
        ...partes
    ].some((p)=>NOMES_BARRADOS.has(perfilResumo(p)))) return 'improprio';
    return null;
}
const NOME_MOTIVO = {
    vazio: 'Escreva um nome.',
    curto: 'Use pelo menos ' + PERFIL_LIMITES.nome[0] + ' letras.',
    longo: 'Nome longo demais.',
    caracteres: 'Use letras, números, espaço, hífen ou apóstrofo, começando por letra.',
    numeros: 'Use no máximo três números.',
    repetido: 'Evite repetir a mesma letra.',
    reservado: 'Esse nome é reservado.',
    improprio: 'Escolha outro nome.'
};
function descricaoRecusada(valor) {
    const t = nomeLimpo(valor);
    if ([
        ...t
    ].length > PERFIL_LIMITES.descricao) return 'longo';
    if (/[<>{}\\]|https?:|www\.|@/i.test(t) || /\d{5}/.test(t.replace(/[\s.-]/g, ''))) return 'caracteres';
    return t.split(/[^\p{L}0-9]+/u).some((p)=>NOMES_BARRADOS.has(perfilResumo(nomeSimples(p)))) ? 'improprio' : null;
}
function idadeFaixa(dia, mes, ano, hoje) {
    if ([
        dia,
        mes,
        ano
    ].every((v)=>v === '' || v === null || v === undefined)) return {
        faixa: 'nd'
    };
    const [d, m, a] = [
        dia,
        mes,
        ano
    ].map(Number);
    if (![
        d,
        m,
        a
    ].every(Number.isInteger) || m < 1 || m > 12 || d < 1 || a < 1000) return {
        erro: 'invalida'
    };
    const bissexto = a % 4 === 0 && a % 100 !== 0 || a % 400 === 0;
    if (d > [
        31,
        bissexto ? 29 : 28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31
    ][m - 1]) return {
        erro: 'invalida'
    };
    const antes = hoje.mes < m || hoje.mes === m && hoje.dia < d, anos = hoje.ano - a - +antes;
    if (anos < 0) return {
        erro: 'futura'
    };
    if (anos > PERFIL_LIMITES.idadeMaxima) return {
        erro: 'invalida'
    };
    return {
        faixa: anos < PERFIL_LIMITES.idadeSocial ? 'menor13' : anos < PERFIL_LIMITES.idadeAdulta ? '13a17' : 'adulto'
    };
}
const PRIVACIDADE = [
    {
        id: 'descricao',
        nome: 'Biografia',
        padrao: 'todos'
    },
    {
        id: 'foto',
        nome: 'Foto própria',
        padrao: 'todos'
    },
    {
        id: 'militar',
        nome: 'Vitórias, derrotas, caçadas e chefes',
        padrao: 'todos'
    },
    {
        id: 'trofeus',
        nome: 'Troféus de caçada',
        padrao: 'todos'
    },
    {
        id: 'conquistas',
        nome: 'Conquistas e vitrine',
        padrao: 'todos'
    },
    {
        id: 'eventos',
        nome: 'Participação em eventos',
        padrao: 'todos'
    },
    {
        id: 'ingresso',
        nome: 'Data de ingresso',
        padrao: 'todos'
    },
    {
        id: 'provincia',
        nome: 'Província',
        padrao: 'todos'
    },
    {
        id: 'atividade',
        nome: 'Estado de atividade',
        padrao: 'amigos'
    },
    {
        id: 'mensagens',
        nome: 'Quem pode mandar mensagem privada',
        padrao: 'amigos'
    },
    {
        id: 'pedidos',
        nome: 'Quem pode pedir amizade',
        padrao: 'todos',
        niveis: [
            'todos',
            'ninguem'
        ]
    }
];
const PRIVACIDADE_NIVEIS = {
    todos: 'Todos',
    amigos: 'Só amigos',
    ninguem: 'Ninguém'
};
const privacidadeItem = (id)=>PRIVACIDADE.find((x)=>x.id === id);
const privacidadeNiveis = (x)=>x.niveis || Object.keys(PRIVACIDADE_NIVEIS);
const privacidadeDe = (p, id)=>p?.social?.privacidade?.[id] || privacidadeItem(id).padrao;
const podeVer = (p, id, relacao)=>relacao === 'eu' || privacidadeDe(p, id) === 'todos' || privacidadeDe(p, id) === 'amigos' && relacao === 'amigo';
function validPerfilSocial(x) {
    return !!x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).every((k)=>k === 'foto' || k === 'privacidade') && (x.foto === undefined || x.foto === true) && (x.privacidade === undefined || !!x.privacidade && typeof x.privacidade === 'object' && !Array.isArray(x.privacidade) && Object.entries(x.privacidade).every(([k, v])=>!!privacidadeItem(k) && privacidadeNiveis(privacidadeItem(k)).includes(v)));
}
function perfilNew() {
    return {
        versao: PERFIL_VERSAO,
        registrado: false,
        convite: true,
        nome: '',
        personagem: 'm',
        tratamento: '',
        retrato: 'governador',
        brasao: {
            ...BRASAO_PADRAO
        },
        moldura: 'ferro',
        titulo: 'nenhum',
        estilo: '',
        descricao: '',
        destaques: [],
        desbloqueios: [],
        privado: {
            faixa: 'nd'
        }
    };
}
function validPerfil(p) {
    const textos = (a)=>Array.isArray(a) && a.every((v)=>typeof v === 'string') && new Set(a).size === a.length;
    return !!p && p.versao === PERFIL_VERSAO && typeof p.registrado === 'boolean' && typeof p.convite === 'boolean' && typeof p.nome === 'string' && [
        ...p.nome
    ].length <= PERFIL_LIMITES.nome[1] && (!p.registrado || !!p.nome) && [
        'f',
        'm'
    ].includes(p.personagem) && [
        '',
        'f',
        'm'
    ].includes(p.tratamento) && !!perfilItem('retratos', p.retrato) && !!p.brasao && Object.keys(p.brasao).length === Object.keys(BRASAO_CAMPOS).length && Object.entries(BRASAO_CAMPOS).every(([k, g])=>!!perfilItem(g, p.brasao[k])) && !!perfilItem('molduras', p.moldura) && !!perfilItem('titulos', p.titulo) && (p.estilo === '' || !!perfilItem('estilos', p.estilo)) && typeof p.descricao === 'string' && [
        ...p.descricao
    ].length <= PERFIL_LIMITES.descricao && textos(p.destaques) && p.destaques.length <= PERFIL_LIMITES.destaques && p.destaques.every((id)=>!!perfilItem('conquistas', id)) && textos(p.desbloqueios) && !!p.privado && PERFIL_FAIXAS.includes(p.privado.faixa) && Object.keys(p.privado).length === 1 && (p.social === undefined || validPerfilSocial(p.social));
}
function perfilRepair(p, spare) {
    if (validPerfil(spare) && (!p || typeof p !== 'object')) return structuredClone(spare);
    const b = perfilNew(), x = p && typeof p === 'object' ? p : {};
    for (const k of Object.keys(b)){
        const t = structuredClone(b);
        if (k === 'brasao') {
            for (const c of Object.keys(BRASAO_CAMPOS))if (perfilItem(BRASAO_CAMPOS[c], x.brasao?.[c])) b.brasao[c] = x.brasao[c];
            continue;
        }
        if (k === 'registrado') continue;
        t[k] = x[k];
        if (validPerfil(t)) b[k] = x[k];
    }
    b.registrado = x.registrado === true && !!b.nome;
    if (x.social && typeof x.social === 'object') {
        const social = {};
        if (x.social.foto === true) social.foto = true;
        const escolhas = Object.entries(x.social.privacidade || {}).filter(([k, v])=>validPerfilSocial({
                privacidade: {
                    [k]: v
                }
            }));
        if (escolhas.length) social.privacidade = Object.fromEntries(escolhas);
        if (Object.keys(social).length) b.social = social;
    }
    return b;
}
const perfilNome = (s)=>s.perfil?.nome || 'Governante';
const reinoNome = (s)=>s.cityName || 'Valedouro';
function tratar(s, texto) {
    const t = s.perfil?.tratamento || '';
    return texto.replace(/\{nome\}/g, perfilNome(s)).replace(/\{reino\}/g, reinoNome(s)).replace(/\{([^{}|]*)\|([^{}|]*)(?:\|([^{}|]*))?\}/g, (_, m, f, n)=>t === 'f' ? f : t === 'm' || n === undefined ? m : n);
}
const perfilTitulo = (s)=>{
    const t = perfilItem('titulos', s.perfil?.titulo);
    return !t || t.id === 'nenhum' ? '' : tratar(s, t.nome);
};
const perfilSocial = (p)=>[
        '13a17',
        'adulto'
    ].includes(p?.privado?.faixa);
function perfilCatalogo(s, grupo) {
    return PERFIL[grupo].map((x)=>({
            ...x,
            liberado: perfilLiberado(s, grupo, x),
            requisito: perfilTextoReq(x)
        }));
}
function perfilConceder(s, grupo, id) {
    check(s.perfil && perfilItem(grupo, id), 'INVALID');
    const k = perfilChave(grupo, id);
    if (!s.perfil.desbloqueios.includes(k)) s.perfil.desbloqueios.push(k);
}
const corLuz = (hex)=>{
    const v = [
        1,
        3,
        5
    ].map((i)=>parseInt(hex.slice(i, i + 2), 16) / 255).map((c)=>c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
};
const corContraste = (a, b)=>{
    const [x, y] = [
        corLuz(a),
        corLuz(b)
    ].sort((p, q)=>q - p);
    return (x + .05) / (y + .05);
};
function brasaoLeitura(b) {
    const c1 = perfilItem('cores', b.cor1).hex, c2 = perfilItem('cores', b.cor2).hex, razao = corContraste(c1, c2);
    return {
        razao,
        boa: b.cor1 !== b.cor2 && razao >= 2
    };
}
function perfilAplicar(s, d) {
    const p = s.perfil, campos = Object.keys(d);
    check(campos.length > 0 && campos.every((k)=>[
            'nome',
            'reino',
            'personagem',
            'retrato',
            'brasao',
            'moldura',
            'titulo',
            'estilo',
            'descricao',
            'destaques',
            'foto'
        ].includes(k)), 'INVALID');
    if ('nome' in d) {
        check(!nomeRecusado(d.nome, 'nome'), 'NAME');
        p.nome = nomeLimpo(d.nome);
    }
    if ('reino' in d) {
        check(!nomeRecusado(d.reino, 'reino'), 'NAME');
        s.cityName = nomeLimpo(d.reino);
    }
    if ('personagem' in d) {
        check([
            'f',
            'm'
        ].includes(d.personagem), 'INVALID');
        p.personagem = p.tratamento = d.personagem;
    }
    const usar = (grupo, id)=>{
        const x = perfilItem(grupo, id);
        check(x, 'INVALID');
        check(perfilLiberado(s, grupo, x), 'LOCKED_ITEM');
        return id;
    };
    if ('retrato' in d) p.retrato = usar('retratos', d.retrato);
    if ('moldura' in d) p.moldura = usar('molduras', d.moldura);
    if ('titulo' in d) p.titulo = usar('titulos', d.titulo);
    if ('estilo' in d) p.estilo = d.estilo === '' ? '' : usar('estilos', d.estilo);
    if ('brasao' in d) {
        check(d.brasao && Object.keys(d.brasao).every((k)=>Object.hasOwn(BRASAO_CAMPOS, k)), 'INVALID');
        const b = {
            ...p.brasao
        };
        for (const [k, id] of Object.entries(d.brasao))b[k] = usar(BRASAO_CAMPOS[k], id);
        check(brasaoLeitura(b).boa, 'CONTRAST');
        p.brasao = b;
    }
    if ('descricao' in d) {
        check(perfilSocial(p) || !d.descricao, 'SOCIAL');
        check(!descricaoRecusada(d.descricao), 'NAME');
        p.descricao = nomeLimpo(d.descricao);
    }
    if ('destaques' in d) {
        check(Array.isArray(d.destaques) && d.destaques.length <= PERFIL_LIMITES.destaques && new Set(d.destaques).size === d.destaques.length, 'INVALID');
        p.destaques = d.destaques.map((id)=>usar('conquistas', id));
    }
    if ('foto' in d) {
        check(typeof d.foto === 'boolean', 'INVALID');
        if (d.foto) {
            check(perfilSocial(p), 'SOCIAL');
            p.social = {
                ...p.social,
                foto: true
            };
        } else perfilSemFoto(p);
    }
}
function perfilSemFoto(p) {
    if (!p.social) return;
    delete p.social.foto;
    if (!Object.keys(p.social).length) delete p.social;
}
function perfilOrder(s, { op, faixa, grupo, ...d }) {
    const p = s.perfil;
    check(p, 'REQUIREMENT');
    if (op === 'registrar') {
        check(!p.registrado, 'REQUIREMENT');
        check('nome' in d && 'reino' in d && 'personagem' in d && 'retrato' in d && PERFIL_FAIXAS.includes(faixa), 'INVALID');
        perfilAplicar(s, d);
        p.privado = {
            faixa
        };
        p.registrado = true;
        p.convite = false;
    } else if (op === 'editar') {
        if (faixa !== undefined) {
            check(PERFIL_FAIXAS.includes(faixa), 'INVALID');
            p.privado = {
                faixa
            };
            if (!perfilSocial(p)) {
                p.descricao = '';
                perfilSemFoto(p);
            }
        }
        if (faixa === undefined || Object.keys(d).length) perfilAplicar(s, d);
        if (p.nome && !p.registrado) {
            p.registrado = true;
            p.convite = false;
            if (!p.tratamento) p.tratamento = p.personagem;
        }
    } else if (op === 'padrao') {
        const base = perfilNew();
        if (grupo === 'brasao') p.brasao = base.brasao;
        else if (grupo === 'aparencia') {
            p.brasao = base.brasao;
            p.moldura = base.moldura;
            p.titulo = base.titulo;
            p.estilo = '';
            p.destaques = [];
        } else check(false, 'INVALID');
    } else if (op === 'convite') p.convite = false;
    else if (op === 'privacidade') {
        const { campo, valor } = d, x = privacidadeItem(campo);
        check(Object.keys(d).length === 2 && !!x && privacidadeNiveis(x).includes(valor), 'INVALID');
        p.social = {
            ...p.social,
            privacidade: {
                ...p.social?.privacidade,
                [campo]: valor
            }
        };
    } else check(false, 'INVALID');
}
const BRASOES_RIVAIS = [
    [
        'gotico',
        'partido',
        'cervo',
        'sinople',
        'marfim'
    ],
    [
        'iberico',
        'pleno',
        'torre',
        'petroleo',
        'prata'
    ],
    [
        'torneio',
        'chevron',
        'aguia',
        'goles',
        'ouro'
    ],
    [
        'redondo',
        'banda',
        'lobo',
        'sable',
        'cobre'
    ],
    [
        'iberico',
        'esquartelado',
        'arvore',
        'purpura',
        'marfim'
    ],
    [
        'gotico',
        'cortado',
        'espada',
        'vinho',
        'prata'
    ],
    [
        'torneio',
        'pleno',
        'leao',
        'cobre',
        'sable'
    ],
    [
        'redondo',
        'partido',
        'aguia',
        'blau',
        'marfim'
    ],
    [
        'gotico',
        'banda',
        'cervo',
        'petroleo',
        'ouro'
    ],
    [
        'iberico',
        'cortado',
        'torre',
        'sable',
        'marfim'
    ],
    [
        'torneio',
        'esquartelado',
        'coroa',
        'sinople',
        'ouro'
    ],
    [
        'redondo',
        'chevron',
        'leao',
        'vinho',
        'ouro'
    ]
];
const ESTILO_RIVAL = {
    mercador: 'mercador',
    guardiao: 'guardiao',
    conquistador: 'conquistador',
    saqueador: 'estrategista'
};
function brasaoDe(w, b) {
    if (b === w || b.perfil) return (b.perfil || w.perfil)?.brasao || BRASAO_PADRAO;
    if (b.publico) return b.publico.brasao;
    const i = w.bots.indexOf(b), [forma, divisao, simbolo, cor1, cor2] = BRASOES_RIVAIS[(i < 0 ? 0 : i) % BRASOES_RIVAIS.length];
    return {
        forma,
        divisao,
        simbolo,
        cor1,
        cor2,
        ornamento: 'nenhum',
        estandarte: [
            'reto',
            'cauda',
            'ponta'
        ][Math.max(0, i) % 3]
    };
}
const influenciaDe = (curtidas, capitulos, conquistas, titulos)=>{
    const r = RULES.social.influencia;
    return curtidas * r.curtida + capitulos * r.capitulo + conquistas * r.conquista + titulos * r.titulo;
};
const RELATOS_DERROTA = [
    'Derrota',
    'Ataque repelido',
    'Ataque conjunto repelido',
    'Ataque ao ponto repelido',
    'Investida repelida',
    'Cidade saqueada',
    'Cidade vencida'
];
const derrotasDe = (b)=>b.mail.filter((m)=>RELATOS_DERROTA.includes(m.title) && (m.title !== 'Cidade vencida' || m.defending)).length;
function perfilPublico(w, b, ver = {}) {
    const p = b.perfil, i = w.bots.indexOf(b), eu = b === w;
    const base = {
        castelo: b.levels[0],
        nivel: lordLevel(b),
        brasao: {
            ...brasaoDe(w, b)
        }
    };
    if (!eu && !p && b.publico) return {
        ...base,
        estilo: '',
        descricao: '',
        destaques: [],
        humano: true,
        ...b.publico
    };
    if (!eu && !p) return {
        ...base,
        nome: lordOf(b).split(' ·')[0],
        reino: b.cityName || 'Reino de ' + (rivals[i] || 'fronteira'),
        retrato: '',
        moldura: 'bronze',
        titulo: '',
        estilo: b.human ? '' : ESTILO_RIVAL[personalityAt(i).id],
        descricao: '',
        destaques: [],
        humano: !!b.human
    };
    const relacao = ver.relacao || (eu ? 'eu' : 'outro'), ve = (id)=>podeVer(p, id, relacao), social = perfilSocial(p);
    const todos = governors(w), indice = todos.indexOf(b), curtidas = ver.curtidas || 0;
    const conquistas = p ? PERFIL.conquistas.filter((x)=>perfilLiberado(b, 'conquistas', x)).map((x)=>x.id) : [];
    const titulos = p ? PERFIL.titulos.filter((x)=>x.id !== 'nenhum' && perfilLiberado(b, 'titulos', x)).length : 0;
    const clan = b.region.clan, alianca = clan >= 0 ? {
        nome: allianceName(w, clan),
        sigla: allianceOf(w, clan)?.tag || ''
    } : null;
    const abates = b.caca?.abates || {}, chefes = (abates.gigante || 0) + (abates.rei || 0), temporadas = b.imperialHistory && eu ? b.imperialHistory : w.imperialHistory;
    return {
        ...base,
        nome: p?.nome || ver.nomeReserva || 'Governante',
        reino: b.cityName || ver.reinoReserva || 'Valedouro',
        retrato: perfilItem('retratos', p?.retrato || 'governador').arte,
        moldura: p?.moldura || 'ferro',
        titulo: perfilTitulo(b),
        estilo: p?.estilo || '',
        descricao: p && social && ve('descricao') ? p.descricao : '',
        destaques: ve('conquistas') ? (p?.destaques || []).slice() : [],
        humano: true,
        codigo: ver.codigo || codigoGovernador(w.start, indice),
        foto: social && p.social?.foto && ve('foto') ? ver.fotoV ?? 1 : 0,
        poder: power(b),
        posicao: rankTable(w, 'poder').findIndex((r)=>r.i === indice) + 1,
        curtidas,
        influencia: influenciaDe(curtidas, b.story?.capitulos.length || 0, conquistas.length, titulos),
        vip: b.vip ? vipView(b).nivel : 0,
        alianca,
        provincia: ve('provincia') ? PROVINCIAS[provinciaDe(b.base)].nome : null,
        ingresso: ve('ingresso') ? ver.ingresso || w.start : null,
        presenca: ve('atividade') ? ver.atividade || null : null,
        conquistas: ve('conquistas') ? conquistas : null,
        militar: ve('militar') ? {
            vitorias: b.region.wins,
            derrotas: derrotasDe(b),
            cacadas: cacaTotal(b),
            chefes
        } : null,
        trofeus: ve('trofeus') ? Object.entries(abates).filter(([e, n])=>n > 0 && cacaEspecie(e)).map(([e, n])=>({
                e,
                n,
                nivel: b.caca.melhor?.[e] || 0
            })) : null,
        eventos: ve('eventos') ? {
            coroas: temporadas.filter((h)=>h.winner === indice).length,
            participacoes: temporadas.filter((h)=>h.entries.includes(indice)).length
        } : null
    };
}
const CODIGO_LETRAS = '23456789ABCDEFGHJKMNPQRSTVWXYZ', CODIGO_TOTAL = CODIGO_LETRAS.length ** 6;
function codigoGovernador(semente, i) {
    let n = (perfilResumo('reino:' + semente) % Math.floor(CODIGO_TOTAL / 13) * 13 + i) % CODIGO_TOTAL;
    n = (n * 48611 + 7919) % CODIGO_TOTAL;
    let r = '';
    for(let k = 0; k < 6; k++){
        r = CODIGO_LETRAS[n % 30] + r;
        n = Math.floor(n / 30);
    }
    return 'CF-' + r;
}
const textoSocial = (v)=>String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').replace(/[\p{C}\u034f\u115f\u1160\u17b4\u17b5\u2800\u3164\uffa0]/gu, '').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/ {2,}/g, ' ').trim();
const textoImproprio = (t)=>t.split(/[^\p{L}0-9]+/u).some((p)=>!!p && NOMES_BARRADOS.has(perfilResumo(nomeSimples(p))));
function trechosChat(texto) {
    const saida = [], re = /\((\d{1,3})\s*,\s*(\d{1,3})\)/g;
    let ini = 0, m;
    while(m = re.exec(texto)){
        const p = [
            Number(m[1]),
            Number(m[2])
        ];
        if (!inRealm(p)) continue;
        if (m.index > ini) saida.push({
            t: texto.slice(ini, m.index)
        });
        saida.push({
            t: m[0],
            p
        });
        ini = m.index + m[0].length;
    }
    if (ini < texto.length) saida.push({
        t: texto.slice(ini)
    });
    return saida;
}
const chaveRepeticao = (t)=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
function chatRecusa(texto, recentes, agora, cartao = false) {
    const r = RULES.social.chat;
    if (!texto && !cartao) return 'VAZIA';
    if ([
        ...texto
    ].length > r.max) return 'LONGA';
    if (textoImproprio(texto)) return 'IMPROPRIA';
    if (recentes.some((m)=>agora - m.t < r.intervaloMs)) return 'RAPIDO';
    if (recentes.filter((m)=>agora - m.t < 60000).length >= r.porMinuto) return 'MUITAS';
    const chave = chaveRepeticao(texto);
    if (chave && recentes.some((m)=>agora - m.t < r.repetidaMs && chaveRepeticao(m.texto) === chave)) return 'REPETIDA';
    return null;
}
const CHAT_CANAIS = [
    'global',
    'local',
    'alianca',
    'privado'
];
function chatChave(canal, ctx, par) {
    if (canal === 'global') return 'global';
    if (canal === 'local') return 'local:' + ctx.provincia;
    if (canal === 'alianca') return ctx.clan >= 0 ? 'alianca:' + ctx.clan : null;
    if (canal === 'privado' && Number.isInteger(par) && par >= 0 && par !== ctx.i) return 'privado:' + Math.min(ctx.i, par) + ':' + Math.max(ctx.i, par);
    return null;
}
function chatTemAcesso(chave, ctx) {
    const [canal, a, b] = chave.split(':');
    if (canal === 'privado') return chave === chatChave('privado', ctx, Number(a) === ctx.i ? Number(b) : Number(a));
    return chave === chatChave(canal, ctx);
}
const chatContexto = (w, i)=>{
    const b = governors(w)[i];
    return {
        i,
        clan: b.region.clan,
        provincia: provinciaDe(b.base)
    };
};
function cartaoRelatorio(s, ref) {
    const m = ref && s.mail.find((m)=>m.id === ref.id && m.t === ref.t && m.title === ref.titulo && Array.isArray(m.p));
    return m ? {
        tipo: 'relatorio',
        titulo: String(m.title),
        acao: String(m.action || ''),
        p: m.p.slice(),
        t: m.t
    } : null;
}
function cartaoReuniao(s) {
    const j = rallyOf(s);
    return j ? {
        tipo: 'reuniao',
        p: j.p.slice(),
        sede: s.base.slice(),
        t: j.end
    } : null;
}
const DENUNCIA_MOTIVOS = {
    nome: 'Nome ou título impróprio',
    foto: 'Foto imprópria',
    mensagem: 'Mensagem ofensiva',
    assedio: 'Assédio ou ameaça',
    spam: 'Spam ou propaganda',
    outro: 'Outro motivo'
};
function socialNovo() {
    return {
        versao: 1,
        curtidas: {},
        amigos: {},
        pedidos: {},
        bloqueios: {},
        denuncias: [],
        proxima: 1,
        silencio: {},
        silenciados: {},
        lidos: {},
        ingresso: {},
        fotoOculta: {}
    };
}
function socialValido(e) {
    const obj = (o)=>!!o && typeof o === 'object' && !Array.isArray(o);
    return obj(e) && e.versao === 1 && [
        'curtidas',
        'amigos',
        'pedidos',
        'bloqueios',
        'silencio',
        'silenciados',
        'lidos',
        'ingresso',
        'fotoOculta'
    ].every((k)=>obj(e[k])) && Array.isArray(e.denuncias) && Number.isSafeInteger(e.proxima) && Object.values(e.curtidas).every((l)=>Array.isArray(l) && new Set(l).size === l.length && l.every(Number.isInteger));
}
const parChave = (a, b)=>Math.min(a, b) + ':' + Math.max(a, b);
const socialBloqueou = (e, a, b)=>(e.bloqueios[a] || []).includes(b);
const socialBarrados = (e, a, b)=>socialBloqueou(e, a, b) || socialBloqueou(e, b, a);
const socialAmigo = (e, a, b)=>!!e.amigos[parChave(a, b)];
const socialCurtidas = (e, a)=>(e.curtidas[a] || []).length;
const socialCurtiu = (e, ator, alvo)=>(e.curtidas[alvo] || []).includes(ator);
const socialAmigos = (e, a)=>Object.keys(e.amigos).map((k)=>k.split(':').map(Number)).filter((p)=>p.includes(a)).map(([x, y])=>x === a ? y : x);
const socialPedidos = (e, a, recebidos)=>Object.keys(e.pedidos).map((k)=>k.split(':').map(Number)).filter((p)=>p[recebidos ? 1 : 0] === a).map((p)=>p[recebidos ? 0 : 1]);
function socialRelacao(e, a, b) {
    return a === b ? 'eu' : socialAmigo(e, a, b) ? 'amigo' : e.pedidos[a + ':' + b] ? 'enviado' : e.pedidos[b + ':' + a] ? 'recebido' : 'outro';
}
function socialAplicar(e, ator, op, alvo, dados, agora) {
    check(Number.isInteger(ator) && ator >= 0 && Number.isInteger(alvo) && alvo >= 0 && alvo !== ator, 'INVALID');
    const limite = RULES.social, barrado = socialBarrados(e, ator, alvo), par = parChave(ator, alvo);
    const soltar = ()=>{
        delete e.pedidos[ator + ':' + alvo];
        delete e.pedidos[alvo + ':' + ator];
    };
    const amizade = ()=>{
        check(socialAmigos(e, ator).length < limite.amizades && socialAmigos(e, alvo).length < limite.amizades, 'LIMITE');
        soltar();
        e.amigos[par] = agora;
    };
    const retirar = (de, doAlvo)=>{
        if (e.curtidas[doAlvo]) e.curtidas[doAlvo] = e.curtidas[doAlvo].filter((i)=>i !== de);
    };
    if (op === 'curtir') {
        check(!barrado, 'BLOQUEADO');
        if (!socialCurtiu(e, ator, alvo)) (e.curtidas[alvo] ??= []).push(ator);
    } else if (op === 'descurtir') retirar(ator, alvo);
    else if (op === 'pedir') {
        check(!barrado, 'BLOQUEADO');
        if (e.amigos[par]) return;
        if (e.pedidos[alvo + ':' + ator]) return amizade();
        if (e.pedidos[ator + ':' + alvo]) return;
        check(dados?.aceitaPedidos !== false, 'PRIVACIDADE');
        check(socialPedidos(e, ator, false).length < limite.pedidos, 'LIMITE');
        e.pedidos[ator + ':' + alvo] = agora;
    } else if (op === 'aceitar') {
        if (e.amigos[par]) return;
        check(!barrado && e.pedidos[alvo + ':' + ator], 'SEM_PEDIDO');
        amizade();
    } else if (op === 'recusar') soltar();
    else if (op === 'desfazer') delete e.amigos[par];
    else if (op === 'bloquear') {
        const l = e.bloqueios[ator] ??= [];
        if (!l.includes(alvo)) {
            check(l.length < limite.bloqueios, 'LIMITE');
            l.push(alvo);
        }
        soltar();
        delete e.amigos[par];
        retirar(ator, alvo);
        retirar(alvo, ator);
    } else if (op === 'desbloquear') e.bloqueios[ator] = (e.bloqueios[ator] || []).filter((i)=>i !== alvo);
    else if (op === 'denunciar') {
        check(Object.hasOwn(DENUNCIA_MOTIVOS, dados?.motivo), 'INVALID');
        const texto = [
            ...textoSocial(dados.texto)
        ].slice(0, limite.denuncia.texto).join(''), msg = dados.msg || null;
        const abertas = e.denuncias.filter((d)=>d.de === ator && !d.resolvida);
        if (abertas.some((d)=>d.alvo === alvo && d.motivo === dados.motivo && d.msg?.chave === msg?.chave && d.msg?.id === msg?.id)) return;
        check(abertas.length < limite.denuncia.abertas, 'LIMITE');
        e.denuncias.push({
            id: e.proxima++,
            de: ator,
            alvo,
            motivo: dados.motivo,
            texto,
            msg,
            t: agora,
            resolvida: false
        });
        while(e.denuncias.length > 500){
            const i = e.denuncias.findIndex((d)=>d.resolvida);
            e.denuncias.splice(i < 0 ? 0 : i, 1);
        }
    } else check(false, 'INVALID');
}
function socialModerar(e, op, d, agora) {
    if (op === 'silenciar') {
        check(Number.isInteger(d.i) && Number.isInteger(d.horas) && d.horas >= 1 && d.horas <= 720, 'INVALID');
        e.silencio[d.i] = agora + d.horas * 3600000;
    } else if (op === 'liberar') {
        check(Number.isInteger(d.i), 'INVALID');
        delete e.silencio[d.i];
    } else if (op === 'ocultarFoto') {
        check(Number.isInteger(d.i), 'INVALID');
        e.fotoOculta[d.i] = true;
    } else if (op === 'mostrarFoto') {
        check(Number.isInteger(d.i), 'INVALID');
        delete e.fotoOculta[d.i];
    } else if (op === 'resolver') {
        const x = e.denuncias.find((x)=>x.id === d.id);
        check(x, 'INVALID');
        x.resolvida = true;
    } else check(false, 'INVALID');
}
function fotoLimpar(b) {
    const r = RULES.social.foto, falhar = ()=>check(false, 'FOTO');
    check(b instanceof Uint8Array && b.length >= 100 && b.length <= r.bytes, 'FOTO');
    const partes = [];
    const junto = ()=>{
        const s = new Uint8Array(partes.reduce((n, p)=>n + p.length, 0));
        let o = 0;
        for (const p of partes){
            s.set(p, o);
            o += p.length;
        }
        return s;
    };
    if (b[0] === 0xff && b[1] === 0xd8) {
        partes.push(b.subarray(0, 2));
        let i = 2, quadro = false, varredura = false;
        for(;;){
            if (i + 1 >= b.length || b[i] !== 0xff) falhar();
            while(b[i + 1] === 0xff)i++;
            const m = b[i + 1];
            if (m === 0xd9) {
                if (i + 2 !== b.length || !varredura) falhar();
                partes.push(b.subarray(i, i + 2));
                break;
            }
            if (i + 3 >= b.length) falhar();
            const n = b[i + 2] << 8 | b[i + 3], fim = i + 2 + n;
            if (n < 2 || fim > b.length) falhar();
            if (m >= 0xe0 && m <= 0xef || m === 0xfe) {
                i = fim;
                continue;
            }
            if (m === 0xc0 || m === 0xc1 || m === 0xc2) {
                const canais = b[i + 9];
                if (quadro || b[i + 4] !== 8 || (b[i + 5] << 8 | b[i + 6]) !== r.lado || (b[i + 7] << 8 | b[i + 8]) !== r.lado || canais !== 1 && canais !== 3 || n !== 8 + 3 * canais) falhar();
                quadro = true;
            } else if (m !== 0xc4 && m !== 0xdb && m !== 0xdd && m !== 0xda) falhar();
            partes.push(b.subarray(i, fim));
            i = fim;
            if (m === 0xda) {
                if (!quadro) falhar();
                varredura = true;
                while(i + 1 < b.length && !(b[i] === 0xff && b[i + 1] !== 0 && b[i + 1] !== 0xff && !(b[i + 1] >= 0xd0 && b[i + 1] <= 0xd7)))i++;
                partes.push(b.subarray(fim, i));
            }
        }
        return {
            tipo: 'image/jpeg',
            bytes: junto()
        };
    }
    const ascii = (o, n)=>String.fromCharCode(...b.subarray(o, o + n));
    const u32 = (o)=>(b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] * 16777216) >>> 0;
    if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP' && u32(4) === b.length - 8) {
        const blocos = {};
        for(let o = 12; o < b.length;){
            if (o + 8 > b.length) falhar();
            const nome = ascii(o, 4), n = u32(o + 4), fim = o + 8 + n + (n & 1);
            if (fim > b.length || blocos[nome] || ![
                'VP8 ',
                'VP8L',
                'VP8X',
                'ALPH',
                'EXIF',
                'XMP ',
                'ICCP'
            ].includes(nome)) falhar();
            blocos[nome] = b.subarray(o, fim);
            o = fim;
        }
        const img = blocos['VP8 '] || blocos.VP8L;
        if (!img || blocos['VP8 '] && blocos.VP8L || img.length < 18) falhar();
        const d = img.subarray(8);
        let largura = 0, altura = 0;
        if (blocos.VP8L) {
            if (d[0] !== 0x2f) falhar();
            const v = (d[1] | d[2] << 8 | d[3] << 16 | d[4] * 16777216) >>> 0;
            largura = (v & 0x3fff) + 1;
            altura = (v >>> 14 & 0x3fff) + 1;
        } else {
            if (d[3] !== 0x9d || d[4] !== 1 || d[5] !== 0x2a) falhar();
            largura = (d[6] | d[7] << 8) & 0x3fff;
            altura = (d[8] | d[9] << 8) & 0x3fff;
        }
        check(largura === r.lado && altura === r.lado, 'FOTO');
        const cabeca = new Uint8Array([
            82,
            73,
            70,
            70,
            0,
            0,
            0,
            0,
            87,
            69,
            66,
            80
        ]);
        partes.push(cabeca);
        if (blocos['VP8 '] && blocos.ALPH) {
            const l = r.lado - 1;
            partes.push(new Uint8Array([
                86,
                80,
                56,
                88,
                10,
                0,
                0,
                0,
                0x10,
                0,
                0,
                0,
                l & 255,
                l >> 8,
                0,
                l & 255,
                l >> 8,
                0
            ]), blocos.ALPH);
        }
        partes.push(img);
        const saida = junto(), n = saida.length - 8;
        saida.set([
            n & 255,
            n >> 8 & 255,
            n >> 16 & 255,
            n >>> 24
        ], 4);
        return {
            tipo: 'image/webp',
            bytes: saida
        };
    }
    check(false, 'FOTO');
    return null;
}
const FALAS = {
    saqueado: [
        'Meus celeiros ainda sentem a sua visita. Não vou esquecer.',
        'Levaram o que era meu. A conta será cobrada.',
        'Reforcei os portões depois da sua última investida.'
    ],
    repelido: [
        'Seus soldados conheceram as minhas muralhas. Volte se quiser conhecê-las de novo.',
        'A última investida parou no meu portão.',
        'Meus vigias agradecem o exercício.'
    ],
    invadiu: [
        'Fui buscar o que precisava na sua cidade. Nada pessoal.',
        'Suas estradas andam mal guardadas, vizinho.',
        'Meus carros voltaram carregados das suas terras.'
    ],
    barrado: [
        'Desta vez as suas muralhas levaram a melhor.',
        'Recuei. Não pense que desisti.',
        'Boa defesa. Vou rever os meus planos.'
    ],
    ponto: [
        'Aquele ponto de coleta tem dono. Fique avisado.',
        'Colhemos onde chegamos primeiro. Ou onde somos mais fortes.'
    ],
    hostil: [
        'Não confio nas suas colunas perto das minhas terras.',
        'Entre nós não há trégua de palavra.',
        'Mantenha distância das minhas estradas.'
    ],
    amigo: [
        'Boas colheitas. Que nossas estradas sigam em paz.',
        'Sua palavra vale por aqui.',
        'Se precisar de mercado, há gente honesta deste lado.'
    ],
    terra: [
        'Minha bandeira agora tremula em {p}.',
        'Tomei posto em {p}. Quem passar, passe com respeito.',
        'As terras em {p} têm novo senhor.'
    ],
    guerra: [
        'Nossas alianças estão em guerra. Que cada um guarde os seus.',
        'Não haverá mais conversa entre as nossas bandeiras.'
    ]
};
function falasDoReino(w) {
    const saida = [], usadas = {};
    const sistema = (chave, canal, t, texto)=>saida.push({
            chave,
            canal,
            tipo: 'sistema',
            i: -1,
            t,
            texto
        });
    const fala = (chave, tipo, i, t, p)=>{
        const l = FALAS[tipo];
        let n = perfilResumo(chave) % l.length;
        if (usadas[tipo] === n) n = (n + 1) % l.length;
        usadas[tipo] = n;
        const canal = provinciaDe(governors(w)[i].base) === provinciaDe(w.base) ? 'local' : 'global';
        saida.push({
            chave,
            canal,
            tipo: 'personagem',
            i,
            t,
            texto: l[n].replace('{p}', p ? '(' + p[0] + ', ' + p[1] + ')' : '')
        });
    };
    if (w.levels[0] >= 2) sistema('castelo:' + w.levels[0], 'global', null, 'Seu castelo chegou ao nível ' + w.levels[0] + '. A cidade cresce.');
    for (const c of w.cacadas?.chefes || [])sistema('chefe:' + c.id, c.p && provinciaDe(c.p) === provinciaDe(w.base) ? 'local' : 'global', c.nasce, 'Um chefe do reino despertou: ' + cacaNome(c.e) + (c.p ? ' em (' + c.p[0] + ', ' + c.p[1] + ')' : '') + '.');
    for (const c of (w.cacadas?.historico || []).slice(0, 2))sistema('chefe-fim:' + c.id, 'global', c.t, cacaNome(c.e) + (c.venceu ? ' foi derrubado.' : ' voltou para os ermos.'));
    if (w.cup?.start !== undefined && !w.cup.done && w.t - w.cup.start < registration) sistema('capital:' + w.cup.start, 'global', w.cup.start, 'As inscrições para a disputa da Capital Imperial estão abertas.');
    const clan = w.region.clan;
    for (const h of (allianceOf(w, clan)?.history || []).slice(0, 6))sistema('alianca:' + clan + ':' + h.t + ':' + perfilResumo(h.text), 'alianca', h.t, h.text + '.');
    const conta = {};
    const cabe = (tipo)=>(conta[tipo] = (conta[tipo] || 0) + 1) <= 3;
    w.bots.forEach((b, k)=>{
        const i = k + 1, c = b.clashes?.[0];
        if (b.human) return;
        if (c) {
            const tipo = /^Você saqueou/.test(c.texto) ? 'saqueado' : /^Seu ataque a um ponto|^Você tomou um ponto/.test(c.texto) ? 'ponto' : /^Seu ataque/.test(c.texto) ? 'repelido' : /saqueou você/.test(c.texto) ? 'invadiu' : /^Você repeliu/.test(c.texto) ? 'barrado' : '';
            if (tipo && cabe(tipo)) fala('choque:' + i + ':' + c.t, tipo, i, c.t);
        } else {
            const v = standingOf(b, w.t), tipo = v <= -30 ? 'hostil' : v >= 30 ? 'amigo' : '';
            if (tipo && cabe(tipo)) fala('relacao:' + i + ':' + tipo + ':' + b.standing.t, tipo, i, b.standing.t);
        }
        const terra = b.estates?.lands?.[0];
        if (terra && cabe('terra')) fala('terra:' + i + ':' + terra.p, 'terra', i, null, terra.p);
        const d = clan >= 0 && b.region.clan >= 0 ? allianceOf(w, clan)?.diplomacy?.[b.region.clan] : 0;
        if (d === 2 && cabe('guerra')) fala('guerra:' + clan + ':' + b.region.clan + ':' + i, 'guerra', i, null);
    });
    return saida;
}
const storyObra = (i, n)=>(s)=>Math.min(n, s.levels[i]);
const storyCastelo = (n, texto = 'Castelo no nível ' + n)=>({
        texto,
        alvo: n,
        lote: 0,
        valor: storyObra(0, n)
    });
const storyPremio = (i)=>({
        recursos: RULES.historia.capitulos[i].recursos,
        acelerador: RULES.historia.capitulos[i].acelerador
    });
const STORY_VERSAO = 2;
const STORY = {
    conselheiro: {
        id: 'aldric',
        nome: 'Sir Aldric',
        cargo: 'Conselheiro da Coroa',
        rostos: [
            'neutra',
            'satisfeita',
            'preocupada',
            'determinada',
            'solene',
            'comemorativa'
        ]
    },
    abertura: [
        {
            rosto: 'solene',
            plano: 'vale',
            texto: 'Durante anos, estas muralhas protegeram nosso povo.'
        },
        {
            rosto: 'preocupada',
            plano: 'muro',
            texto: 'Mas nenhuma fortaleza permanece de pé sem trabalhadores, alimento e soldados.'
        },
        {
            rosto: 'determinada',
            plano: 'castelo',
            texto: 'Hoje começa o seu reinado, {meu senhor|minha senhora}. {reino} espera por {nome}.'
        }
    ],
    cerimonia: {
        rosto: 'comemorativa',
        texto: 'Quando chegamos aqui havia cinza e silêncio. Hoje há pão, muro e guarda. {Meu senhor|Minha senhora}, o vale já sabe de quem é esta casa.'
    },
    retorno: {
        rosto: 'satisfeita',
        texto: 'Que bom ver {o senhor|a senhora} de volta. Enquanto esteve fora:'
    },
    prologo: [
        {
            arte: 'prologo_1',
            titulo: 'A noite em que a Coroa se partiu',
            texto: 'Eu estava de guarda quando o velho rei morreu sem herdeiro. A Coroa de Ferro rachou sobre o peito dele, e ninguém ousou recolher os pedaços.'
        },
        {
            arte: 'prologo_2',
            titulo: 'Os reinos separados',
            texto: 'Cada casa levou um fragmento e chamou aquilo de trono. Vi irmãos marcharem contra irmãos enquanto as fronteiras ficavam sem sentinela.'
        },
        {
            arte: 'prologo_3',
            titulo: 'Tambores na montanha',
            texto: 'Quando os reinos brigam, as tribos orcs contam os nossos mortos. Os fortes abandonados voltaram a ter fogo, e não é fogo nosso.'
        },
        {
            arte: 'prologo_4',
            titulo: 'O castelo que restou',
            texto: 'Este castelo não caiu porque alguém ficou. Agora há quem o governe, e eu continuo de guarda.'
        }
    ],
    livro: [
        {
            id: 'identidade',
            numero: 'I',
            titulo: 'A identidade da Coroa',
            texto: 'Um reino precisa saber a quem seguir. Diga-me o seu nome e o nome destas terras.'
        },
        {
            id: 'trono',
            numero: 'II',
            titulo: 'A ascensão ao trono',
            texto: 'O trono estava vazio fazia anos. Venha ver o que lhe cabe.'
        },
        {
            id: 'reconstrucao',
            numero: 'III',
            titulo: 'A reconstrução do reino',
            texto: 'Antes de estandartes, telhados e pão.'
        },
        {
            id: 'defesa',
            numero: 'IV',
            titulo: 'A defesa da Coroa',
            texto: 'Quem tem celeiro precisa de muro, e quem tem muro precisa de gente sobre ele.'
        },
        {
            id: 'muralhas',
            numero: 'V',
            titulo: 'Além das muralhas',
            texto: 'O vale não termina no nosso portão. O perigo também não.'
        },
        {
            id: 'reinado',
            numero: 'VI',
            titulo: 'Um novo reinado',
            texto: 'O povo quer ver quem reergueu esta casa.'
        }
    ],
    passos: [
        {
            id: 'identidade',
            cap: 'identidade',
            tipo: 'registro',
            req: [],
            evento: 'perfil',
            objetivo: 'Apresente-se ao reino',
            rosto: 'solene',
            texto: 'Diga-me o seu nome, para que eu o anuncie nas muralhas.'
        },
        {
            id: 'castelo',
            cap: 'trono',
            tipo: 'ver',
            req: [
                'identidade'
            ],
            evento: 'visto',
            alvo: 'lote:0',
            objetivo: 'Toque no castelo',
            rosto: 'neutra',
            texto: 'Este castelo é o que nos restou, {meu senhor|minha senhora}. É por ele que vamos recomeçar. Toque nele.'
        },
        {
            id: 'serraria',
            cap: 'reconstrucao',
            tipo: 'construir',
            lote: 1,
            req: [
                'castelo'
            ],
            evento: 'obra',
            objetivo: 'Construa a serraria',
            rosto: 'determinada',
            texto: 'Sem madeira não há telhado, ponte nem lança. Comece pela serraria.'
        },
        {
            id: 'madeira',
            cap: 'reconstrucao',
            tipo: 'coletar',
            lote: 1,
            recurso: 0,
            req: [
                'serraria'
            ],
            evento: 'coleta',
            objetivo: 'Recolha a madeira',
            rosto: 'satisfeita',
            texto: 'As primeiras toras estão cortadas. Recolha-as antes que a chuva as apodreça.'
        },
        {
            id: 'fazenda',
            cap: 'reconstrucao',
            tipo: 'construir',
            lote: 5,
            req: [
                'madeira'
            ],
            evento: 'obra',
            objetivo: 'Construa a fazenda',
            rosto: 'neutra',
            texto: 'Serradores com fome não serram por muito tempo. O povo precisa de uma fazenda.'
        },
        {
            id: 'missoes',
            cap: 'reconstrucao',
            tipo: 'recompensa',
            minimo: 3,
            req: [
                'fazenda'
            ],
            evento: 'recompensa',
            objetivo: 'Receba as recompensas da jornada',
            rosto: 'satisfeita',
            texto: 'Cada obra sua é lembrada. As casas fiéis mandaram o que podiam: receba.'
        },
        {
            id: 'tenda',
            cap: 'defesa',
            tipo: 'construir',
            lote: 16,
            req: [
                'missoes'
            ],
            evento: 'obra',
            objetivo: 'Construa a tenda militar',
            rosto: 'determinada',
            texto: 'Há gente disposta a lutar por nós, dormindo no barro. Dê-lhes uma tenda.'
        },
        {
            id: 'muralha',
            cap: 'defesa',
            tipo: 'construir',
            lote: 12,
            req: [
                'tenda'
            ],
            evento: 'obra',
            objetivo: 'Construa a muralha',
            rosto: 'preocupada',
            texto: 'Vi pegadas de batedores orcs perto do rio. Quero um muro antes da próxima lua.'
        },
        {
            id: 'nivel2',
            cap: 'defesa',
            tipo: 'melhorar',
            lote: 0,
            nivel: 2,
            req: [
                'muralha'
            ],
            evento: 'obra',
            objetivo: 'Castelo no nível 2',
            rosto: 'determinada',
            texto: 'Nada no reino cresce além do castelo. Amplie-o e poderemos erguer um quartel.'
        },
        {
            id: 'quartel',
            cap: 'defesa',
            tipo: 'construir',
            lote: 2,
            req: [
                'nivel2'
            ],
            evento: 'obra',
            objetivo: 'Construa o quartel',
            rosto: 'neutra',
            texto: 'Coragem temos. Falta quem a ensine a segurar um escudo. Erga o quartel.'
        },
        {
            id: 'treinar',
            cap: 'defesa',
            tipo: 'treinar',
            lote: 2,
            unidade: 0,
            minimo: 10,
            req: [
                'quartel'
            ],
            evento: 'treino',
            objetivo: 'Treine 10 soldados',
            rosto: 'determinada',
            texto: 'Dez voluntários esperam no pátio. Treine-os, e o vale saberá que há guarda outra vez.'
        },
        {
            id: 'marcha',
            cap: 'muralhas',
            tipo: 'marcha',
            acao: 'gather',
            req: [
                'treinar'
            ],
            evento: 'marcha',
            objetivo: 'Busque madeira no vale',
            rosto: 'neutra',
            texto: 'Há um bosque a poucos passos do portão. Escolha os soldados: eles vão até lá, ficam cortando madeira e só voltam com a carga cheia.'
        },
        {
            id: 'acampamento',
            cap: 'muralhas',
            tipo: 'marcha',
            acao: 'attack',
            minimo: 10,
            req: [
                'marcha'
            ],
            evento: 'vitoria',
            objetivo: 'Vença o acampamento próximo',
            rosto: 'preocupada',
            texto: 'Bandidos acamparam perto da estrada. São poucos. Dez dos nossos bastam, se formos agora.'
        },
        {
            id: 'cerimonia',
            cap: 'reinado',
            tipo: 'cerimonia',
            req: [
                'acampamento'
            ],
            evento: 'premio',
            objetivo: 'Receba a homenagem do reino',
            rosto: 'comemorativa',
            texto: 'O povo está no pátio, {meu senhor|minha senhora}. Eles vieram ver quem reergueu esta casa.'
        }
    ],
    apoio: {
        gratis: {
            rosto: 'satisfeita',
            texto: 'Falta pouco nesta obra. Toque no medalhão GRÁTIS e os pedreiros terminam agora, sem custo.',
            objetivo: 'Conclua a obra sem custo'
        },
        obra: {
            rosto: 'neutra',
            texto: 'Os pedreiros já trabalham. Aguarde ou use uma aceleração.',
            objetivo: 'Obra em andamento'
        },
        fila: {
            rosto: 'neutra',
            texto: 'Os pedreiros ainda estão em outra obra. Assim que terminarem, seguimos.',
            objetivo: 'Aguarde a obra atual'
        },
        treino: {
            rosto: 'satisfeita',
            texto: 'Os recrutas já estão no pátio. Aguarde o fim do treino ou use uma aceleração.',
            objetivo: 'Treino em andamento'
        },
        recolher: {
            rosto: 'neutra',
            texto: 'Falta {recurso} para o próximo passo, e há produção pronta. Recolha.',
            objetivo: 'Recolha {recurso}'
        },
        missao: {
            rosto: 'satisfeita',
            texto: 'Falta {recurso}, mas há recompensas da jornada à sua espera.',
            objetivo: 'Receba as recompensas'
        },
        mochila: {
            rosto: 'neutra',
            texto: 'Falta {recurso}. Há mantimentos guardados na mochila; abra e use.',
            objetivo: 'Use um pacote da mochila'
        },
        socorro: {
            rosto: 'preocupada',
            texto: 'Falta {recurso}. Posso pedir socorro às casas fiéis.',
            objetivo: 'Peça socorro'
        },
        volta: {
            rosto: 'neutra',
            texto: 'A coluna volta com carga. Quando ela entrar pelo portão, teremos {recurso}.',
            objetivo: 'Aguarde a coluna'
        },
        espera: {
            rosto: 'neutra',
            texto: 'Falta {recurso}. A produção da cidade cobre isso em pouco tempo.',
            objetivo: 'Aguarde a produção'
        },
        semTropa: {
            rosto: 'preocupada',
            texto: 'Não há soldados suficientes na cidade. Treine mais alguns antes de sair.',
            objetivo: 'Treine mais soldados'
        },
        indo: {
            rosto: 'neutra',
            texto: 'A coluna está na estrada. Acompanhe pelo mapa; ela volta sozinha.',
            objetivo: 'Acompanhe a marcha'
        },
        coletando: {
            rosto: 'satisfeita',
            texto: 'Chegaram e já cortam madeira. O ponto é nosso enquanto ficarem, mas outro senhor pode atacá-lo. Se quiser, chame-os de volta antes.',
            objetivo: 'Acompanhe a coleta'
        },
        voltando: {
            rosto: 'satisfeita',
            texto: 'Os nossos estão voltando com o que conseguiram carregar.',
            objetivo: 'Aguarde o retorno'
        },
        livre: {
            rosto: 'neutra',
            texto: 'Seguimos quando quiser. Eu guardo o lugar onde paramos.',
            objetivo: 'Continue quando quiser'
        }
    },
    dicas: [
        {
            id: 'dica_identidade',
            rosto: 'solene',
            texto: 'O reino cresce e ainda não sei como anunciar o seu nome. Quer escolher nome, rosto e brasão?',
            alvo: 'perfil',
            acao: 'Escolher',
            ajuda: 'identidade'
        },
        {
            id: 'dica_correio',
            rosto: 'satisfeita',
            texto: 'Chegaram cartas com presentes. O que vier por elas só é seu depois de receber.',
            alvo: 'correio',
            acao: 'Abrir correio',
            ajuda: 'inventario'
        },
        {
            id: 'dica_cronica',
            rosto: 'comemorativa',
            texto: 'Mais um capítulo do seu reinado está completo. Há prêmio à sua espera.',
            alvo: 'cronica',
            acao: 'Ver capítulo',
            ajuda: 'missoes'
        },
        {
            id: 'dica_hospital',
            rosto: 'preocupada',
            texto: 'Temos feridos e nenhum leito. Com um hospital, eles voltam à tropa em vez de definhar.',
            alvo: 'lote:3',
            acao: 'Ver hospital',
            ajuda: 'tropas'
        },
        {
            id: 'dica_curar',
            rosto: 'preocupada',
            texto: 'Há feridos no hospital. A cura custa pouco e devolve soldados já treinados.',
            alvo: 'lote:3',
            acao: 'Curar',
            ajuda: 'tropas'
        },
        {
            id: 'dica_mochila',
            rosto: 'neutra',
            texto: 'O que você recebe fica na mochila até ser usado. Guarde as acelerações longas para obras longas.',
            alvo: 'mochila',
            acao: 'Abrir mochila',
            ajuda: 'inventario'
        },
        {
            id: 'dica_acelerar',
            rosto: 'neutra',
            texto: 'Esta obra vai demorar. Uma aceleração da mochila encurta a espera.',
            alvo: 'acelerar',
            acao: 'Ver obra',
            ajuda: 'aceleracao'
        },
        {
            id: 'dica_vip',
            rosto: 'satisfeita',
            texto: 'O seu prestígio abre portas: há um presente VIP por dia, sem custo.',
            alvo: 'vip',
            acao: 'Ver VIP',
            ajuda: 'aceleracao'
        },
        {
            id: 'dica_pesquisa',
            rosto: 'determinada',
            texto: 'A Academia está de portas abertas. Um estudo por vez, e cada um vale para sempre.',
            alvo: 'pesquisa',
            acao: 'Pesquisar',
            ajuda: 'pesquisa'
        },
        {
            id: 'dica_alianca',
            rosto: 'neutra',
            texto: 'Outros reinos do vale formam alianças. Quem tem amigos termina obras mais cedo. A escolha é sua.',
            alvo: 'alianca',
            acao: 'Ver alianças',
            ajuda: 'aliancas'
        },
        {
            id: 'dica_espiao',
            rosto: 'preocupada',
            texto: 'Antes de atacar, mande um só homem olhar. Um batedor conta o que há atrás do muro.',
            alvo: 'mapa',
            acao: 'Abrir mapa',
            ajuda: 'marchas'
        },
        {
            id: 'dica_armadilha',
            rosto: 'determinada',
            texto: 'A muralha comporta armadilhas. Elas lutam por nós mesmo quando a tropa está fora.',
            alvo: 'lote:12',
            acao: 'Ver muralha',
            ajuda: 'protecao'
        },
        {
            id: 'dica_forja',
            rosto: 'satisfeita',
            texto: 'A Ferraria já aceita encomendas. Peças de equipamento valem para todas as suas tropas.',
            alvo: 'forja',
            acao: 'Ver ferraria',
            ajuda: 'tropas'
        },
        {
            id: 'dica_escudo',
            rosto: 'neutra',
            texto: 'O Escudo da Paz impede saques à cidade. Atacar outro senhor o desfaz na hora.',
            alvo: 'escudo',
            acao: 'Ver proteção',
            ajuda: 'protecao'
        }
    ],
    capitulos: [
        {
            id: 'cap1',
            titulo: 'VII. Fumaça nas chaminés',
            castelo: 1,
            abertura: {
                rosto: 'neutra',
                texto: 'Todo reino começa com um teto, um campo e um muro. O nosso não será diferente.'
            },
            conclusao: {
                rosto: 'satisfeita',
                texto: 'Contei doze chaminés acesas esta noite. As famílias estão voltando.'
            },
            objetivos: [
                storyCastelo(2),
                {
                    texto: 'Serraria construída',
                    alvo: 1,
                    lote: 1,
                    valor: storyObra(1, 1)
                },
                {
                    texto: 'Fazenda construída',
                    alvo: 1,
                    lote: 5,
                    valor: storyObra(5, 1)
                },
                {
                    texto: 'Muralha erguida',
                    alvo: 1,
                    lote: 12,
                    valor: storyObra(12, 1)
                }
            ],
            premio: storyPremio(0)
        },
        {
            id: 'cap2',
            titulo: 'VIII. Pedra sobre pedra',
            castelo: 2,
            abertura: {
                rosto: 'preocupada',
                texto: 'Os tambores soam mais perto à noite. Muro alto não assusta orc, mas deixa criança dormir.'
            },
            conclusao: {
                rosto: 'satisfeita',
                texto: 'Encostei a mão no muro novo. Ele não treme. Nós também não.'
            },
            objetivos: [
                storyCastelo(4),
                {
                    texto: 'Muralha no nível 3',
                    alvo: 3,
                    lote: 12,
                    valor: storyObra(12, 3)
                },
                {
                    texto: 'Hospital construído',
                    alvo: 1,
                    lote: 3,
                    valor: storyObra(3, 1)
                }
            ],
            premio: storyPremio(1)
        },
        {
            id: 'cap3',
            titulo: 'IX. Estandartes no pátio',
            castelo: 4,
            abertura: {
                rosto: 'determinada',
                texto: 'Muros não detêm ninguém para sempre. Dê-me gente treinada e eu lhe dou um exército.'
            },
            conclusao: {
                rosto: 'comemorativa',
                texto: 'Hoje passei a tropa em revista. Ninguém baixou os olhos.'
            },
            objetivos: [
                storyCastelo(5),
                {
                    texto: 'Quartel no nível 4',
                    alvo: 4,
                    lote: 2,
                    valor: storyObra(2, 4)
                },
                {
                    texto: 'Campo de arqueiros construído',
                    alvo: 1,
                    lote: 9,
                    valor: storyObra(9, 1)
                },
                {
                    texto: 'Soldados de infantaria treinados',
                    alvo: 100,
                    lote: 2,
                    valor: (s)=>s.trained
                }
            ],
            premio: storyPremio(2)
        },
        {
            id: 'cap4',
            titulo: 'X. A estrada além do portão',
            castelo: 5,
            abertura: {
                rosto: 'neutra',
                texto: 'Os outros senhores do vale já ouviram falar de {reino}. Melhor que nos vejam na estrada do que atrás da porta.'
            },
            conclusao: {
                rosto: 'satisfeita',
                texto: 'Nossas colunas foram longe e voltaram. Isso, no vale, vale mais que ameaça.'
            },
            objetivos: [
                storyCastelo(6),
                {
                    texto: 'Acampamento próximo vencido',
                    alvo: 1,
                    valor: (s)=>+!!s.won
                },
                {
                    texto: 'Marchas enviadas',
                    alvo: 5,
                    valor: (s)=>s.region.dispatches
                }
            ],
            premio: storyPremio(3)
        },
        {
            id: 'cap5',
            titulo: 'XI. Os fragmentos da Coroa',
            castelo: 6,
            abertura: {
                rosto: 'solene',
                texto: 'As grandes casas voltaram os olhos para cá. Cada uma guarda um pedaço da Coroa e teme quem possa reuni-los.'
            },
            conclusao: {
                rosto: 'comemorativa',
                texto: 'A Coroa ainda não tem dono. Mas hoje, no vale, já se diz o seu nome sem baixar a voz.'
            },
            objetivos: [
                storyCastelo(8),
                {
                    texto: 'Embaixada construída',
                    alvo: 1,
                    lote: 14,
                    valor: storyObra(14, 1)
                },
                {
                    texto: 'Soldados de infantaria treinados',
                    alvo: 500,
                    lote: 2,
                    valor: (s)=>s.trained
                }
            ],
            premio: storyPremio(4)
        }
    ]
};
const STORY_ESTADOS = [
    'ativo',
    'pulado',
    'concluido'
];
const storyMarchas = (s)=>s.jobs.filter((j)=>j.p);
const storyJogou = (s)=>s.reward > 0 || s.trained > 0 || s.id > 0 || s.jobs.length > 0 || s.ledger.length > 0 || s.levels.some((l, i)=>l > (i === 0 || i === 13 ? 1 : 0));
const STORY_FEITO = {
    identidade: (s)=>s.perfil?.registrado,
    castelo: (s)=>s.levels[1] > 0 || s.jobs.length > 0,
    serraria: (s)=>s.levels[1] > 0,
    madeira: (s)=>s.taken || s.levels[0] >= 2,
    fazenda: (s)=>s.levels[5] > 0,
    missoes: (s)=>s.reward >= 3,
    tenda: (s)=>s.levels[16] > 0,
    muralha: (s)=>s.levels[12] > 0,
    nivel2: (s)=>s.levels[0] >= 2,
    quartel: (s)=>s.levels[2] > 0,
    treinar: (s)=>s.trained >= 10,
    marcha: (s)=>s.won || s.region.dispatches > 0 && !storyMarchas(s).length,
    acampamento: (s)=>s.won
};
const storyPrecisaAcelerar = (s)=>s.jobs.find((j)=>[
            'build',
            'tech',
            'train'
        ].includes(j.kind) && j.end - s.t > vipGratis(s) * 1000 && j.end - s.t > 600000);
const STORY_DICA = {
    dica_identidade: (s)=>s.perfil && !s.perfil.registrado && s.perfil.convite,
    dica_correio: (s)=>(s.post || []).some(postPendente),
    dica_cronica: (s)=>storyCronicaPronta(s),
    dica_hospital: (s)=>sum(s.hurt) > 0 && !s.levels[3] && s.levels[0] >= 2,
    dica_curar: (s)=>sum(s.hurt) > 0 && s.levels[3] > 0 && !s.jobs.some((j)=>j.kind === 'heal'),
    dica_mochila: (s)=>Object.keys(s.inventory || {}).length > 0,
    dica_acelerar: (s)=>storyPrecisaAcelerar(s) && itemCatalog.some((d)=>d.kind === 'speed' && itemCount(s, d.id) > 0),
    dica_vip: (s)=>s.vip && vipView(s).diarioDisponivel,
    dica_pesquisa: (s)=>s.levels[8] > 0 && !sum(s.tech) && !s.jobs.some((j)=>j.kind === 'tech'),
    dica_alianca: (s)=>s.levels[0] >= 4 && s.region.clan < 0,
    dica_espiao: (s)=>s.levels[0] >= 5 && s.won && sum(s.army) > 0,
    dica_armadilha: (s)=>s.levels[12] >= 2 && !s.traps && trapCapacity(s) > 0,
    dica_forja: (s)=>s.levels[FERRARIA] > 0,
    dica_escudo: (s)=>itemCount(s, 'shield24') + itemCount(s, 'shield8') + itemCount(s, 'shield1') > 0
};
function storyNew() {
    return {
        versao: STORY_VERSAO,
        prologo: false,
        tutorial: 'ativo',
        feitos: [],
        premio: false,
        capitulos: []
    };
}
function storyFrom(s) {
    return !s.pioneer || storyJogou(s) ? {
        ...storyNew(),
        prologo: true,
        tutorial: 'pulado',
        premio: true
    } : storyNew();
}
const STORY_ANTIGOS = [
    'castelo',
    'recursos',
    'serraria',
    'fazenda',
    'coletar',
    'missoes',
    'tenda',
    'muralha',
    'suprimentos',
    'acelerar',
    'nivel2',
    'gratis',
    'soldo',
    'quartel',
    'treinar',
    'mapa',
    'marcha'
];
function storyMigrate(s) {
    const x = s.story;
    if (!x || x.versao === STORY_VERSAO) return;
    if (!Array.isArray(x.feitos)) return;
    const marca = (id)=>{
        if (!x.feitos.includes(id)) x.feitos.push(id);
    };
    if (STORY_ANTIGOS.every((id)=>x.feitos.includes(id))) marca('acampamento');
    if (x.prologo || x.feitos.length || storyJogou(s)) {
        marca('identidade');
        x.prologo = true;
    }
    x.versao = STORY_VERSAO;
}
function validStory(x) {
    const textos = (a)=>Array.isArray(a) && a.every((v)=>typeof v === 'string') && new Set(a).size === a.length;
    return !!x && x.versao === STORY_VERSAO && typeof x.prologo === 'boolean' && STORY_ESTADOS.includes(x.tutorial) && typeof x.premio === 'boolean' && textos(x.feitos) && textos(x.capitulos) && (x.pacote === undefined || typeof x.pacote === 'boolean') && (x.semDicas === undefined || typeof x.semDicas === 'boolean') && (x.conselhos === undefined || validConselhos(x.conselhos));
}
const storyDone = (s, feitos, id)=>feitos.includes(id) || !!STORY_FEITO[id]?.(s);
function storyMark(s, id) {
    if (s.story && !s.story.feitos.includes(id)) s.story.feitos.push(id);
}
const storyPassos = STORY.passos.filter((p)=>p.tipo !== 'cerimonia');
function storySync(s) {
    if (!s.story) return;
    for (const p of storyPassos)if (storyDone(s, s.story.feitos, p.id)) storyMark(s, p.id);
    const x = s.story;
    if (x.tutorial === 'ativo' && x.premio && storyPassos.every((p)=>x.feitos.includes(p.id))) x.tutorial = 'concluido';
}
const storyIndice = (s, x)=>x.tutorial === 'concluido' ? -1 : storyPassos.findIndex((p)=>!storyDone(s, x.feitos, p.id));
const storyCronicaPronta = (s)=>{
    const x = s.story;
    return !!x && x.tutorial !== 'ativo' && STORY.capitulos.some((c, i)=>!x.capitulos.includes(c.id) && s.levels[0] >= c.castelo && (!i || x.capitulos.includes(STORY.capitulos[i - 1].id)) && c.objetivos.every((o)=>o.valor(s) >= o.alvo));
};
const STORY_RECURSOS = [
    'madeira',
    'comida',
    'pedra',
    'ferro'
];
function storyMissoes(s) {
    const q = quest(s);
    return Math.max(0, (q < 0 ? (s.pioneer ? chapters : quests).length : q) - s.reward);
}
function storyApoio(s, custo) {
    const falta = custo.map((v, k)=>Math.max(0, v - s.r[k])), k = falta.findIndex((v)=>v > 0);
    if (k < 0) return null;
    const recurso = STORY_RECURSOS[k], dado = (chave, alvo, extra = {})=>({
            estado: 'falta',
            chave,
            alvo,
            recurso,
            falta,
            ...extra
        });
    if (collectable(s, k) >= Math.min(falta[k], 20) && collectable(s, k) > 0) return dado('recolher', 'recolher:' + k);
    if (storyMissoes(s)) return dado('missao', 'missao');
    if ([
        'wood',
        'food',
        'stone',
        'iron'
    ].some((n, i)=>i === k && itemCatalog.some((d)=>d.id.startsWith(n) && itemCount(s, d.id) > 0)) || itemCount(s, 'supplies') > 0 && k < 3) return dado('mochila', 'mochila');
    const volta = storyMarchas(s).find((j)=>j.kind === 'back' && j.loot?.[k] > 0);
    if (volta) return dado('volta', 'fila:' + volta.id, {
        fim: volta.end
    });
    if (s.t >= s.aid && sum(aidPlan(s)) > 0) return dado('socorro', 'socorro');
    const hora = rate(s, k);
    return dado('espera', [
        'lote:1',
        'lote:5',
        'lote:6',
        'lote:7'
    ][k], hora > 0 ? {
        fim: s.t + Math.ceil((falta[k] - collectable(s, k)) / hora * 3600000)
    } : {
        bloqueio: 'sem produção de ' + recurso
    });
}
function storyColeta(s) {
    const livre = (p)=>inRealm(p) && !(s.used[String(p)] > s.t) && tile(p).k >= 0 && tile(p).k < 4 && nodeStock(s, p, s.t) >= 50 && !pontoOcupado(s, p);
    const perto = (p)=>Math.hypot(p[0] - s.base[0], p[1] - s.base[1]);
    if (livre(starterWood) && perto(starterWood) <= 12) return starterWood.slice();
    let melhor = null;
    for(let dx = -12; dx <= 12; dx++)for(let dy = -12; dy <= 12; dy++){
        const p = [
            s.base[0] + dx,
            s.base[1] + dy
        ];
        if (livre(p) && (!melhor || perto(p) < perto(melhor))) melhor = p;
    }
    return melhor || starterWood.slice();
}
function storyPassoEstado(s, p) {
    if (p.tipo === 'registro') return {
        estado: 'pronto',
        alvo: 'registro'
    };
    if (p.tipo === 'ver') return {
        estado: 'pronto',
        alvo: p.alvo
    };
    if (p.tipo === 'cerimonia') return {
        estado: 'pronto',
        alvo: 'cerimonia'
    };
    if (p.tipo === 'construir' || p.tipo === 'melhorar') {
        const obras = s.jobs.filter((j)=>j.kind === 'build'), minha = obras.find((j)=>j.i === p.lote);
        if (minha) return freeFinish(s, minha) ? {
            estado: 'andamento',
            chave: 'gratis',
            alvo: 'gratis:' + minha.id,
            fim: minha.end
        } : {
            estado: 'andamento',
            chave: 'obra',
            alvo: 'fila:' + minha.id,
            fim: minha.end
        };
        if (obras.length >= buildLimit(s)) {
            const j = obras.slice().sort((a, b)=>a.end - b.end)[0];
            return freeFinish(s, j) ? {
                estado: 'fila',
                chave: 'gratis',
                alvo: 'gratis:' + j.id,
                fim: j.end
            } : {
                estado: 'fila',
                chave: 'fila',
                alvo: 'fila:' + j.id,
                fim: j.end
            };
        }
        return storyApoio(s, plan(s, p.lote).cost) || {
            estado: 'pronto',
            alvo: 'lote:' + p.lote
        };
    }
    if (p.tipo === 'coletar') {
        if (collectable(s, p.recurso) > 0) return {
            estado: 'pronto',
            alvo: 'recolher:' + p.recurso
        };
        const hora = rate(s, p.recurso);
        return {
            estado: 'espera',
            chave: 'espera',
            recurso: STORY_RECURSOS[p.recurso],
            alvo: 'lote:' + p.lote,
            ...hora > 0 ? {
                fim: s.t + Math.ceil(3600000 / hora)
            } : {
                bloqueio: 'sem produção'
            }
        };
    }
    if (p.tipo === 'recompensa') return storyMissoes(s) ? {
        estado: 'pronto',
        alvo: 'missao',
        atual: s.reward,
        total: p.minimo
    } : {
        estado: 'espera',
        chave: 'livre',
        alvo: 'missao',
        bloqueio: 'nenhuma recompensa pronta'
    };
    const treino = s.jobs.find((j)=>j.kind === 'train' && j.i === 0);
    const treinar = (n, chave)=>treino ? {
            estado: 'andamento',
            chave: 'treino',
            alvo: 'fila:' + treino.id,
            fim: treino.end
        } : storyApoio(s, train(s, 0, n).cost) || {
            estado: chave ? 'falta' : 'pronto',
            alvo: 'treinar',
            ...chave ? {
                chave
            } : {}
        };
    if (p.tipo === 'treinar') return treinar(Math.max(1, p.minimo - s.trained));
    const alvo = p.acao === 'attack' ? first : storyColeta(s), colunas = storyMarchas(s), minha = colunas.find((j)=>j.kind !== 'back' && (p.acao !== 'attack' || same(j.p, first))) || colunas[0];
    if (minha) return {
        estado: 'andamento',
        chave: minha.kind === 'back' ? 'voltando' : minha.kind === 'hold' ? 'coletando' : 'indo',
        alvo: 'fila:' + minha.id,
        fim: minha.end
    };
    const minimo = p.minimo || 1;
    if (sum(s.army) < minimo) return treinar(minimo - sum(s.army), 'semTropa');
    return {
        estado: 'pronto',
        alvo: 'marcha:' + alvo.join(',')
    };
}
function storySituacao(s) {
    const x = s.story || storyFrom(s), n = storyIndice(s, x), fim = n < 0;
    if (fim && (x.premio || x.tutorial === 'concluido')) return null;
    const p = fim ? STORY.passos[STORY.passos.length - 1] : storyPassos[n];
    const e = storyPassoEstado(s, p), apoio = e.chave ? STORY.apoio[e.chave] : null;
    const troca = (t)=>tratar(s, t.replace(/\{recurso\}/g, e.recurso || ''));
    const cap = STORY.livro.find((c)=>c.id === p.cap);
    return {
        passo: p.id,
        tipo: p.tipo,
        indice: fim ? storyPassos.length : n,
        total: STORY.passos.length,
        capitulo: {
            id: cap.id,
            numero: cap.numero,
            titulo: cap.titulo
        },
        estado: e.estado,
        chave: e.chave || '',
        alvo: e.alvo,
        fim: e.fim,
        falta: e.falta,
        bloqueio: e.bloqueio,
        rosto: apoio?.rosto || p.rosto,
        texto: troca(apoio?.texto || p.texto),
        objetivo: troca(apoio?.objetivo || p.objetivo),
        meta: p.objetivo
    };
}
function storyDiagnostico(s) {
    const x = s.story || storyFrom(s), q = storySituacao(s);
    return {
        tutorial: x.tutorial,
        passo: q?.passo || null,
        estado: q?.estado || 'encerrado',
        alvo: q?.alvo || null,
        bloqueio: q?.bloqueio || null,
        falta: q?.falta || null,
        dependencias: STORY.passos.map((p)=>({
                id: p.id,
                feito: p.tipo === 'cerimonia' ? x.premio : storyDone(s, x.feitos, p.id),
                req: p.req,
                aberto: p.req.every((r)=>storyDone(s, x.feitos, r))
            }))
    };
}
function storyLivro(s) {
    const x = s.story || storyFrom(s), feito = (p)=>x.tutorial === 'concluido' || (p.tipo === 'cerimonia' ? x.premio : storyDone(s, x.feitos, p.id));
    return STORY.livro.map((c)=>{
        const ps = STORY.passos.filter((p)=>p.cap === c.id);
        return {
            ...c,
            feitos: ps.filter(feito).length,
            total: ps.length,
            passos: ps.map((p)=>({
                    id: p.id,
                    objetivo: p.objetivo,
                    feito: feito(p)
                }))
        };
    });
}
function storyView(s) {
    const x = s.story || storyFrom(s);
    const passo = storyIndice(s, x);
    const dica = x.tutorial === 'ativo' || x.semDicas ? null : STORY.dicas.find((d)=>!x.feitos.includes(d.id) && STORY_DICA[d.id](s))?.id || null;
    return {
        dica,
        dicas: !x.semDicas,
        prologo: x.prologo,
        tutorial: x.tutorial,
        passo,
        premioDisponivel: passo < 0 && !x.premio,
        premio: {
            itens: {
                ...RULES.boasVindas
            }
        },
        capitulos: STORY.capitulos.map((c, i)=>{
            const resgatado = x.capitulos.includes(c.id);
            const objetivos = c.objetivos.map((o)=>({
                    texto: o.texto,
                    atual: resgatado ? o.alvo : Math.min(o.alvo, o.valor(s)),
                    alvo: o.alvo,
                    ...o.lote === undefined ? {} : {
                        lote: o.lote
                    }
                }));
            return {
                id: c.id,
                liberado: resgatado || x.tutorial !== 'ativo' && s.levels[0] >= c.castelo && (!i || x.capitulos.includes(STORY.capitulos[i - 1].id)),
                objetivos,
                completo: objetivos.every((o)=>o.atual >= o.alvo),
                resgatado
            };
        })
    };
}
function storyGrant(s, premio, causa) {
    s.boost = Math.min(itemLimit, s.boost + premio.acelerador);
    credit(s, premio.recursos.slice(), causa);
}
function storyOrder(s, { op, id }) {
    const x = s.story;
    check(x, 'REQUIREMENT');
    if (op === 'prologo') x.prologo = true;
    else if (op === 'visto') {
        check(STORY.passos.some((p)=>p.id === id && p.tipo === 'ver') || STORY.dicas.some((d)=>d.id === id), 'INVALID');
        storyMark(s, id);
    } else if (op === 'conselho') conselhoMarcar(s, id);
    else if (op === 'dicas') {
        if (x.semDicas) delete x.semDicas;
        else x.semDicas = true;
    } else if (op === 'pular') {
        if (x.tutorial === 'ativo') {
            x.tutorial = 'pulado';
            x.premio = true;
            vipConceder(s);
        }
    } else if (op === 'retomar') {
        if (x.tutorial === 'pulado') x.tutorial = 'ativo';
    } else if (op === 'premio') {
        check(storyView(s).premioDisponivel, 'REQUIREMENT');
        x.premio = true;
        x.tutorial = 'concluido';
        vipConceder(s);
    } else if (op === 'capitulo') {
        const c = storyView(s).capitulos.find((c)=>c.id === id);
        check(c && c.liberado && c.completo && !c.resgatado, 'REQUIREMENT');
        x.capitulos.push(c.id);
        const dados = STORY.capitulos.find((k)=>k.id === c.id), n = STORY.capitulos.indexOf(dados);
        storyGrant(s, dados.premio, 'Capítulo');
        postAdd(s, {
            id: 'capitulo-' + c.id,
            cat: 'sistema',
            de: STORY.conselheiro.nome,
            titulo: 'Capítulo concluído · ' + dados.titulo,
            texto: tratar(s, dados.conclusao.texto)
        });
        vipPontos(s, 'capitulo', c.id, n);
    } else check(false, 'INVALID');
}
function storyRepair(backup) {
    return validStory(backup) ? structuredClone(backup) : {
        ...storyNew(),
        prologo: true,
        tutorial: 'pulado',
        premio: true,
        pacote: true,
        capitulos: STORY.capitulos.map((c)=>c.id)
    };
}
const BESTIARIO = {
    versao: 2,
    faccoes: {
        orcs: {
            nome: 'Tribos Orcs',
            origem: 'Quando a Coroa se partiu, as guarnições da serra desceram para lutar entre si e deixaram os fortes vazios. Os clãs só precisaram atravessar a neve e acender o fogo.'
        },
        feras: {
            nome: 'Feras dos Ermos',
            origem: 'Doze invernos sem caça nem guarda. Os lobos perderam o medo da estrada antes de nós perdermos o medo deles.'
        },
        ancestrais: {
            nome: 'Antigos da serra',
            origem: 'As velhas pedreiras cavaram fundo demais. O que dormia na rocha acordou com o barulho das nossas guerras.'
        }
    },
    tipos: [
        {
            id: 'lobo',
            faccao: 'feras',
            nome: 'Lobo cinzento',
            plural: 'lobos cinzentos',
            tropa: 'lobos',
            lema: 'Rápido, magro e nunca sozinho.',
            saber: [
                'Investe em linha reta. Infantaria de escudos fechados o segura.',
                'O bando segue uma loba velha. Quando ela recua, todos recuam.',
                'Caçam de madrugada, junto às plantações. Os fazendeiros aprenderam a dormir de lanterna acesa.'
            ]
        },
        {
            id: 'batedor',
            faccao: 'orcs',
            nome: 'Batedor orc',
            plural: 'batedores orcs',
            tropa: 'batedores',
            lema: 'Conta as nossas fogueiras e volta para contar aos outros.',
            saber: [
                'Anda leve e luta mal. O perigo é o que ele viu antes de morrer.',
                'Marca as árvores com três riscos. Um risco a mais significa ouro.',
                'Foram os primeiros a descer a serra. Acharam os fortes abertos e a comida ainda no sal.'
            ]
        },
        {
            id: 'guerreiro',
            faccao: 'orcs',
            nome: 'Guerreiro orc',
            plural: 'guerreiros orcs',
            tropa: 'guerreiros',
            lema: 'Machado de ferro ruim, braço de ferro bom.',
            saber: [
                'Linha fechada e lenta. Arqueiros fazem o estrago antes do encontro.',
                'Cada cicatriz no peito é uma lua de serviço ao clã.',
                'Não queima o que pretende morar. Por isso tantos fortes ainda estão de pé.'
            ]
        },
        {
            id: 'arqueiro',
            faccao: 'orcs',
            nome: 'Atirador orc',
            plural: 'atiradores orcs',
            tropa: 'atiradores',
            lema: 'Flecha preta, pena de corvo.',
            saber: [
                'Sozinho é frágil. Cavalaria o alcança antes da terceira flecha.',
                'Usa arco de teixo roubado das nossas torres de caça.',
                'Dizem que não atira em sinos. Ninguém descobriu por quê.'
            ]
        },
        {
            id: 'ogro',
            faccao: 'orcs',
            nome: 'Ogro de cerco',
            plural: 'ogros de cerco',
            tropa: 'ogros',
            lema: 'Não conhece porta. Conhece parede.',
            saber: [
                'Pesado e devagar. Ataque depressa, antes que ele escolha onde bater.',
                'Os clãs o alimentam com metade de cada saque.',
                'A brecha da nossa muralha norte tem a largura dos ombros de um deles.'
            ]
        },
        {
            id: 'chefe',
            faccao: 'orcs',
            nome: 'Chefe de clã',
            plural: 'chefes de clã',
            tropa: 'guarda do clã',
            lema: 'Usa coroa de osso e não ri dela.',
            saber: [
                'Traz de tudo na guarda. Leve um exército equilibrado.',
                'Só manda enquanto vence. Cada chefe caído abre uma briga entre os clãs.',
                'Todos juraram ao mesmo rei, no trono de cinzas. Nenhum o viu sem elmo.'
            ]
        },
        {
            id: 'gigante',
            faccao: 'ancestrais',
            nome: 'Gigante de granito',
            plural: 'gigantes de granito',
            tropa: 'pedras vivas',
            lema: 'A montanha levantou para ver quem fazia tanto barulho.',
            saber: [
                'A primeira pele é pedra: máquinas de cerco ferem mais que lâminas.',
                'Dorme quando o cansam. As feridas continuam abertas para o próximo assalto.',
                'Nas pedreiras velhas há o contorno de um corpo deitado, do tamanho de uma aldeia.'
            ]
        },
        {
            id: 'rei',
            faccao: 'orcs',
            nome: 'Rei das Cinzas',
            plural: 'reis das cinzas',
            tropa: 'guarda das cinzas',
            lema: 'Um fragmento da Coroa de Ferro arde na testa dele.',
            saber: [
                'Muda de guarda conforme sangra. Mude de tropa também.',
                'Desce com a invasão e senta onde mais se queimou.',
                'Diz-se que um dia guardou um forte do rei antigo, e que esperou um reforço que nunca veio.'
            ]
        }
    ],
    acampamentos: [
        {
            id: 'posto',
            nome: 'Posto de batedores',
            plural: 'postos de batedores',
            faccao: 'orcs',
            regiao: 0,
            lema: 'Quatro estacas e olhos demais.',
            tropa: 'batedores'
        },
        {
            id: 'toca',
            nome: 'Toca de lobos',
            plural: 'tocas de lobos',
            faccao: 'feras',
            regiao: 0,
            lema: 'O bando inteiro, e de barriga vazia.',
            tropa: 'lobos'
        },
        {
            id: 'acampamento',
            nome: 'Acampamento de guerra',
            plural: 'acampamentos de guerra',
            faccao: 'orcs',
            regiao: 1,
            lema: 'Saqueia caravanas e divide à noite.',
            tropa: 'guerreiros'
        },
        {
            id: 'fortaleza',
            nome: 'Fortaleza ocupada',
            plural: 'fortalezas ocupadas',
            faccao: 'orcs',
            regiao: 2,
            lema: 'Muro nosso, bandeira deles.',
            tropa: 'guarnição orc'
        }
    ]
};
const CONSELHO_RITMO = {
    entreMs: 240000,
    lendaMs: 5400000,
    repeteMs: 72000000
};
const conselhoLivre = (w)=>!!freeBuildQueue(w);
function conselhoObra(w) {
    if (!conselhoLivre(w) || w.levels[0] >= MAX_LEVEL) return null;
    const x = nextInvestment(w, 0);
    if (!x || x.inProgress || x.d.req.length || !x.d.cost.every((v, k)=>v <= w.r[k])) return null;
    return w.levels[x.i] > 0 || unlockFits(w, x.i) ? x : null;
}
const unlockFits = (w, i)=>{
    const l = suggestParcel(w, i);
    return l !== null && l !== undefined;
};
function conselhoPonto(w) {
    if (w.jobs.some((j)=>j.p) || sum(w.army) < 20 || w.levels[0] < 2) return null;
    let melhor = null;
    for(let dx = -9; dx <= 9; dx++)for(let dy = -9; dy <= 9; dy++){
        const p = [
            w.base[0] + dx,
            w.base[1] + dy
        ];
        if (!inRealm(p)) continue;
        const t = tile(p);
        if (!(t.k >= 0 && t.k < 4) || nodeStock(w, p, w.t) < nodeCapacity(p) * .6 || pontoOcupado(w, p)) continue;
        const nota = Math.hypot(dx, dy) - t.l + w.r[t.k] / Math.max(1, cap(w)) * 6;
        if (!melhor || nota < melhor.nota) melhor = {
            p,
            t,
            nota
        };
    }
    return melhor;
}
function conselhoCaca(w) {
    if (w.levels[0] < CACA.castelo || sum(w.army) < 40 || w.jobs.filter((j)=>j.p).length >= marchLimit(w) || !cacaComandante(w)) return null;
    const l = monstrosPerto(w, w.base, 22).filter((m)=>!cacaBloqueio(w, m) && !cacaEspecie(m.e).encontro && !cacaEspecie(m.e).covil && cacaEspecie(m.e).vigor <= vigorLivre(w)).sort((a, b)=>distance(a.p, w.base) - distance(b.p, w.base) || a.n - b.n).slice(0, 4);
    for (const m of l){
        const a = w.army.map((n)=>Math.floor(n * Math.min(1, marchSize(w) / sum(w.army))));
        if (sum(a) && cacaPrevia(w, w, m, a, activeFormation(a, 1)).dificuldade <= 1) return m;
    }
    return null;
}
const conselhoChefe = (w)=>w.levels[0] < CACA.castelo || sum(w.army) < 200 ? null : (w.cacadas?.chefes || []).find((c)=>c.vida > 0 && c.vai > w.t && cacaEspecie(c.e).castelo <= w.levels[0] && !c.golpes?.[0]);
const CONSELHOS = [
    {
        id: 'ataque',
        tema: 'Defesa',
        rosto: 'preocupada',
        urgente: true,
        repeteMs: 1200000,
        quando: (w)=>incomingRaids(w)[0],
        texto: ()=>'O farol avistou uma coluna inimiga vindo para cá. Reveja a defesa enquanto há tempo.',
        alvo: ()=>'protecao',
        acao: 'Ver defesa'
    },
    {
        id: 'ponto',
        tema: 'Coleta',
        rosto: 'preocupada',
        urgente: true,
        repeteMs: 1200000,
        quando: (w)=>ataquesAosPontos(w)[0],
        texto: (w, x)=>'Há uma coluna indo para o nosso ponto de ' + goods[tile(x.j.p).k].toLowerCase() + '. Chame a tropa de volta ou deixe que ela resista.',
        alvo: ()=>'marchas',
        acao: 'Ver marchas'
    },
    {
        id: 'caca_estreia',
        tema: 'Caçadas',
        rosto: 'solene',
        repeteMs: 864000000,
        quando: (w)=>cacaTotal(w) ? null : conselhoCaca(w),
        texto: (w, m)=>'Os batedores acharam rastro de ' + cacaNome(m.e).toLowerCase() + ' perto dos campos. É um bom começo: quem limpa a estrada volta a mandar nela.',
        alvo: (w, m)=>'caca:' + m.p,
        acao: 'Ver a criatura'
    },
    {
        id: 'invasao',
        tema: 'Caçadas',
        rosto: 'preocupada',
        repeteMs: 259200000,
        quando: (w)=>w.levels[0] >= CACA.castelo && cacaTotal(w) > 0 && invasaoInfo(w.t).ativa,
        texto: ()=>'Os clãs desceram a serra outra vez e fincaram covis à volta das cidades. Cada covil derrubado conta para a defesa do vale.',
        alvo: ()=>'pavilhao:invasao',
        acao: 'Ver invasão'
    },
    {
        id: 'chefe',
        tema: 'Caçadas',
        rosto: 'preocupada',
        repeteMs: 86400000,
        quando: conselhoChefe,
        texto: (w, c)=>cacaNome(c.e) + ' foi visto no vale. Ninguém o derruba sozinho; cada golpe nosso conta na partilha.',
        alvo: ()=>'pavilhao:chefes',
        acao: 'Ver chefe'
    },
    {
        id: 'vigor',
        tema: 'Caçadas',
        rosto: 'determinada',
        repeteMs: 43200000,
        quando: (w)=>cacaTotal(w) && vigorLivre(w) >= VIGOR.maximo * .9 ? conselhoCaca(w) : null,
        texto: (w, m)=>'A tropa está descansada e o vigor, quase cheio. Há rastro de ' + cacaNome(m.e).toLowerCase() + ', nível ' + m.n + ', a ' + Math.ceil(distance(m.p, w.base)) + ' casas daqui.',
        alvo: (w, m)=>'caca:' + m.p,
        acao: 'Ver a criatura'
    },
    {
        id: 'escudo',
        tema: 'Defesa',
        rosto: 'preocupada',
        repeteMs: 36000000,
        quando: (w)=>w.levels[0] >= PVP.casteloMinimo && safeUntil(w) > w.t && safeUntil(w) - w.t < 3600000,
        texto: ()=>'A nossa proteção termina em menos de uma hora. Convém recolher a tropa e guardar o que for precioso.',
        alvo: ()=>'protecao',
        acao: 'Ver proteção'
    },
    {
        id: 'feridos',
        tema: 'Tropas',
        rosto: 'preocupada',
        quando: (w)=>sum(w.hurt) >= 5 && w.levels[3] > 0 && !w.jobs.some((j)=>j.kind === 'heal'),
        texto: (w)=>'Temos ' + sum(w.hurt) + ' feridos no hospital. Curar custa menos que treinar de novo.',
        alvo: ()=>'lote:3',
        acao: 'Curar'
    },
    {
        id: 'obra',
        tema: 'Construções',
        rosto: 'determinada',
        repeteMs: 14400000,
        quando: conselhoObra,
        texto: (w, x)=>x.i ? 'Os pedreiros estão livres. ' + names[x.i] + ' no nível ' + (w.levels[x.i] + 1) + ' nos deixa mais perto do castelo ' + (w.levels[0] + 1) + '.' : 'Tudo pronto para ampliar o castelo ao nível ' + (w.levels[0] + 1) + '. Os pedreiros só esperam a sua palavra.',
        alvo: (w, x)=>'lote:' + x.i,
        acao: 'Ver obra'
    },
    {
        id: 'agenda',
        tema: 'Construções',
        rosto: 'determinada',
        repeteMs: 43200000,
        quando: (w)=>{
            if (conselhoLivre(w) || !agendaLimite(w) || agendaDe(w).length) return null;
            const c = (niveisPrevistos(w)[0] < MAX_LEVEL ? [
                0,
                ...castleNeeds(niveisPrevistos(w)[0] + 1).map((n)=>n[0])
            ] : []).find((i)=>!agendaPlano(w, i).erro);
            return c === undefined ? null : {
                i: c
            };
        },
        texto: (w, x)=>'Os pedreiros estão ocupados, mas já podemos deixar paga a próxima obra: ' + (x.i ? names[x.i] : 'o castelo') + '. Ela começa sozinha quando houver mão livre.',
        alvo: (w, x)=>'construcao:' + x.i,
        acao: 'Agendar'
    },
    {
        id: 'troca',
        tema: 'Recursos',
        rosto: 'neutra',
        repeteMs: 86400000,
        quando: (w)=>{
            if (!w.levels[MERCADO] || trocaInfo(w).restante < trocaInfo(w).limite) return null;
            const x = nextInvestment(w, 0);
            if (!x || x.inProgress || x.d.req.length) return null;
            const falta = [
                0,
                1,
                2,
                3
            ].find((k)=>x.d.cost[k] > w.r[k]), sobra = [
                0,
                1,
                2,
                3
            ].find((k)=>w.r[k] > x.d.cost[k] * 3 && w.r[k] > cap(w) * .3);
            return falta === undefined || sobra === undefined ? null : {
                falta,
                sobra
            };
        },
        texto: (w, x)=>'Temos ' + goods[x.sobra].toLowerCase() + ' de sobra e falta ' + goods[x.falta].toLowerCase() + ' para a próxima obra. Os mercadores aceitam a troca, com a taxa deles.',
        alvo: ()=>'construcao:' + MERCADO,
        acao: 'Ver Mercado'
    },
    {
        id: 'armazem',
        tema: 'Recursos',
        rosto: 'neutra',
        quando: (w)=>w.levels[0] >= 3 && w.r.findIndex((v)=>v >= cap(w) * .95) + 1,
        texto: (w, x)=>'O armazém não comporta mais ' + goods[x - 1].toLowerCase() + '. Gaste em obras ou amplie o armazém.',
        alvo: ()=>'lote:4',
        acao: 'Ver armazém'
    },
    {
        id: 'recolher',
        tema: 'Recursos',
        rosto: 'neutra',
        repeteMs: 21600000,
        quando: (w)=>{
            const k = [
                0,
                1,
                2,
                3
            ].find((k)=>collectable(w, k) >= Math.max(200, rate(w, k) * 3));
            return k === undefined ? null : {
                k
            };
        },
        texto: (w, x)=>'Há ' + goods[x.k].toLowerCase() + ' pronta nos depósitos faz horas. Recolha antes que o monte pare de crescer.',
        alvo: (w, x)=>'recolher:' + x.k,
        acao: 'Recolher'
    },
    {
        id: 'coleta',
        tema: 'Coleta',
        rosto: 'neutra',
        repeteMs: 28800000,
        quando: conselhoPonto,
        texto: (w, x)=>'A tropa descansa e há ' + goods[x.t.k].toLowerCase() + ' por perto. Mande quem carrega bem; quanto mais gente, mais rápido o trabalho.',
        alvo: (w, x)=>'marcha:' + x.p.join(','),
        acao: 'Ver ponto'
    },
    {
        id: 'treino',
        tema: 'Tropas',
        rosto: 'determinada',
        repeteMs: 28800000,
        quando: (w)=>w.levels[2] > 0 && w.levels[0] >= 3 && !w.jobs.some((j)=>j.kind === 'train') && train(w, 0, 10).cost.every((v, k)=>v * 3 <= w.r[k]) && sum(w.army) < armyCapacity(w) * .6,
        texto: ()=>'O quartel está em silêncio. Um lote de soldados hoje evita aperto amanhã.',
        alvo: ()=>'treinar',
        acao: 'Treinar'
    },
    {
        id: 'estudo',
        tema: 'Pesquisa',
        rosto: 'neutra',
        repeteMs: 43200000,
        quando: (w)=>w.levels[8] > 0 && sum(w.tech) > 0 && !w.jobs.some((j)=>j.kind === 'tech') && research.some((_, i)=>w.tech[i] < researchLimit(w, i) && !techPlan(w, i).req?.length && techPlan(w, i).cost.every((v, k)=>v <= w.r[k])),
        texto: ()=>'A Academia está sem estudo em andamento, e temos com que pagar o próximo.',
        alvo: ()=>'pesquisa',
        acao: 'Pesquisar'
    },
    {
        id: 'muralha',
        tema: 'Defesa',
        rosto: 'preocupada',
        repeteMs: 86400000,
        quando: (w)=>w.levels[0] >= 6 && w.levels[12] > 0 && w.levels[12] < w.levels[0] - 2,
        texto: (w)=>'A muralha ficou no nível ' + w.levels[12] + ' enquanto o castelo cresceu. É ela que segura o primeiro golpe.',
        alvo: ()=>'lote:12',
        acao: 'Ver muralha'
    },
    {
        id: 'farol',
        tema: 'Defesa',
        rosto: 'neutra',
        repeteMs: 172800000,
        quando: (w)=>w.levels[0] >= 5 && w.levels[13] < 3,
        texto: (w)=>w.levels[13] ? 'O farol ainda vê pouco. Mais alto, ele diz quem vem e de onde.' : 'Sem farol, só saberemos do inimigo quando ele chegar ao portão.',
        alvo: ()=>'lote:13',
        acao: 'Ver farol'
    },
    {
        id: 'estreia',
        tema: 'Defesa',
        rosto: 'solene',
        repeteMs: 864000000,
        quando: (w)=>w.levels[0] === PVP.casteloMinimo - 1,
        texto: ()=>'No castelo ' + PVP.casteloMinimo + ' termina a proteção de reino novo. Antes disso, quero muralha firme e hospital pronto.',
        alvo: ()=>'lote:12',
        acao: 'Ver muralha'
    },
    {
        id: 'oportunidade',
        tema: 'Oportunidades',
        rosto: 'determinada',
        repeteMs: 43200000,
        quando: (w)=>w.levels[0] >= 5 && w.won && !w.jobs.some((j)=>j.p) && sum(w.army) >= 60 && fama(w).drops < RULES.mapa.quedasPorDia,
        texto: ()=>'Os acampamentos do vale guardam material de forja. Um batedor antes, a coluna depois.',
        alvo: ()=>'mapa',
        acao: 'Abrir mapa'
    }
];
const LENDAS = [
    {
        id: 'l_chegada',
        ate: 3,
        texto: 'Quando chegamos, uma raiz atravessava o salão de fora a fora. Deixei um pedaço dela na parede, para lembrar.'
    },
    {
        id: 'l_poco',
        ate: 4,
        texto: 'O primeiro balde que tiramos do poço veio com folhas e uma ferradura. Disseram que era sorte. Preferi ferver a água.'
    },
    {
        id: 'l_muro',
        de: 2,
        ate: 7,
        texto: 'As pedras caídas do muro velho são boas. Os antigos cortavam bem; só lhes faltou quem o defendesse.'
    },
    {
        id: 'l_andaimes',
        de: 4,
        ate: 8,
        texto: 'As crianças já dão nome aos andaimes. O mais alto chama-se Aldric, porque range e não cai.'
    },
    {
        id: 'l_estandarte',
        de: 5,
        ate: 12,
        texto: 'Guardei o estandarte da casa numa arca por onze invernos. Falta pouco para ele ver o vento outra vez.'
    },
    {
        id: 'l_torre',
        de: 8,
        ate: 14,
        texto: 'O mestre pedreiro pediu para gravar o nome do pai na torre refeita. Autorizei em seu nome, {meu senhor|minha senhora}.'
    },
    {
        id: 'l_tapete',
        de: 11,
        texto: 'Estenderam o tapete vermelho no pátio. Pisei nele com a bota suja e ninguém teve coragem de reclamar.'
    },
    {
        id: 'l_clas',
        de: 4,
        ate: 12,
        texto: 'Os orcs não tomaram os nossos fortes. Encontraram-nos vazios. Fomos nós que saímos primeiro, atrás de uma coroa.'
    },
    {
        id: 'l_lobos',
        de: 4,
        ate: 14,
        texto: 'Antes da guerra havia guardas de caça. Sem eles, os lobos aprenderam o caminho dos currais. Alguém precisa lembrá-los.'
    },
    {
        id: 'l_granito',
        de: 16,
        texto: 'Meu avô dizia que a pedreira velha respirava. Achei que era conto, até ver a encosta se levantar e ir embora.'
    },
    {
        id: 'l_cinzas',
        de: 20,
        texto: 'O Rei das Cinzas usa um pedaço da nossa Coroa. Servi com um capitão que tinha aquele mesmo andar. Prefiro não ter certeza.'
    },
    {
        id: 'l_coroa',
        de: 12,
        texto: 'Os velhos contam que a Coroa se partiu num jantar, não numa guerra. Convém lembrar disso quando receber visitas.'
    },
    {
        id: 'l_vale',
        de: 6,
        texto: 'Do alto da muralha contei fogueiras onde antes só havia mato. O vale está voltando a ser nosso, e de quem mora nele.'
    },
    {
        id: 'l_capital',
        de: 15,
        texto: 'Já vi a Coroa de Ferro trocar de mãos três vezes. Quem a segurou por mais tempo foi quem menos falou dela.'
    }
];
const conselhoVisto = (w, id)=>w.story?.conselhos?.[id];
const conselhoUltimo = (w)=>Math.max(0, ...Object.values(w.story?.conselhos || {}));
function conselhoFala(w, c, x) {
    return {
        id: c.id,
        tema: c.tema,
        rosto: c.rosto,
        urgente: !!c.urgente,
        texto: tratar(w, c.texto(w, x)),
        alvo: c.alvo(w, x),
        acao: c.acao
    };
}
function conselhosAgora(w) {
    return !w.story || w.story.tutorial === 'ativo' ? [] : CONSELHOS.map((c)=>({
            c,
            x: c.quando(w)
        })).filter((o)=>o.x).map((o)=>conselhoFala(w, o.c, o.x));
}
const lendasAbertas = (w)=>LENDAS.filter((l)=>w.levels[0] >= (l.de || 1) && w.levels[0] <= (l.ate || MAX_LEVEL));
function conselhoProximo(w) {
    if (!w.story || w.story.tutorial === 'ativo' || w.story.semDicas) return null;
    const folga = w.t - conselhoUltimo(w);
    for (const c of CONSELHOS){
        const v = conselhoVisto(w, c.id);
        if (v !== undefined && w.t - v < (c.repeteMs || CONSELHO_RITMO.repeteMs) || !c.urgente && folga < CONSELHO_RITMO.entreMs) continue;
        const x = c.quando(w);
        if (x) return conselhoFala(w, c, x);
    }
    if (folga < CONSELHO_RITMO.lendaMs && conselhoUltimo(w)) return null;
    const l = lendasAbertas(w).find((l)=>conselhoVisto(w, l.id) === undefined);
    return l ? {
        id: l.id,
        tema: 'Lembrança',
        rosto: 'neutra',
        urgente: false,
        texto: tratar(w, l.texto),
        alvo: '',
        acao: ''
    } : null;
}
function validConselhos(x) {
    return !!x && typeof x === 'object' && !Array.isArray(x) && Object.entries(x).every(([k, v])=>(CONSELHOS.some((c)=>c.id === k) || LENDAS.some((l)=>l.id === k)) && Number.isSafeInteger(v) && v >= 0);
}
function conselhoMarcar(s, id) {
    check(CONSELHOS.some((c)=>c.id === id) || LENDAS.some((l)=>l.id === id), 'INVALID');
    s.story.conselhos = {
        ...s.story.conselhos || {},
        [id]: s.t
    };
}
const JORNADA_CATEGORIAS = [
    {
        id: 'historia',
        nome: 'História principal',
        arte: 'medal_book'
    },
    {
        id: 'desenvolvimento',
        nome: 'Desenvolvimento',
        arte: 'medal_build'
    },
    {
        id: 'economia',
        nome: 'Economia',
        arte: 'medal_collect'
    },
    {
        id: 'exercito',
        nome: 'Exército',
        arte: 'medal_army'
    },
    {
        id: 'exploracao',
        nome: 'Exploração',
        arte: 'medal_map'
    },
    {
        id: 'aliancas',
        nome: 'Alianças',
        arte: 'medal_alliance'
    },
    {
        id: 'opcionais',
        nome: 'Opcionais',
        arte: 'medal_crown'
    }
];
const obraRotulo = (s, i)=>s.levels[i] ? 'Melhorar' : 'Construir';
function jornadaDestino(s, q) {
    if (q === 1) return {
        ir: s.levels[1] ? 'recolher:0' : 'lote:1',
        acao: s.levels[1] ? 'Recolher' : 'Construir'
    };
    if (q === 7) return {
        ir: s.levels[2] ? 'treinar' : 'lote:2',
        acao: s.levels[2] ? 'Treinar' : 'Construir'
    };
    if (q === 9) return {
        ir: 'marcha:' + first.join(','),
        acao: 'Ir'
    };
    if (q === 10) return {
        ir: 'marchas',
        acao: 'Acompanhar'
    };
    return {
        ir: 'lote:' + guidance[q],
        acao: obraRotulo(s, guidance[q])
    };
}
function proximoCastelo(s) {
    const nivel = s.levels[0] + 1;
    if (nivel > MAX_LEVEL) return null;
    const libera = UNLOCKS.map((u, i)=>({
            i,
            ...u
        })).filter((u)=>u.nivel === nivel && !s.levels[u.i]).map((u)=>names[u.i]);
    return {
        nivel,
        libera: [
            ...new Set(libera)
        ],
        falta: plan(s, 0).req.map(([i, n])=>names[i] + ' no nível ' + n)
    };
}
function jornadaView(s) {
    const itens = [], add = (cat, x)=>itens.push({
            cat,
            atual: 0,
            alvo: 1,
            pronta: false,
            recebida: false,
            ...x
        });
    const v = storyView(s), passo = s.story?.tutorial === 'ativo' ? storySituacao(s) : null;
    if (passo) add('historia', {
        id: 'passo',
        titulo: passo.objetivo,
        detalhe: 'Capítulo ' + passo.capitulo.numero + ' · ' + passo.capitulo.titulo,
        atual: passo.indice,
        alvo: passo.total - 1,
        ir: passo.alvo,
        acao: passo.tipo === 'cerimonia' ? 'Continuar' : 'Ir'
    });
    v.capitulos.forEach((c, i)=>{
        const d = STORY.capitulos[i];
        if (!c.liberado || c.resgatado) return;
        const falta = c.objetivos.find((o)=>o.atual < o.alvo);
        add('historia', {
            id: c.id,
            titulo: d.titulo,
            detalhe: falta ? falta.texto : tratar(s, d.conclusao.texto),
            atual: c.objetivos.filter((o)=>o.atual >= o.alvo).length,
            alvo: c.objetivos.length,
            pronta: c.completo,
            recursos: d.premio.recursos,
            aceleradores: d.premio.acelerador,
            vip: VIP.fontes.capitulo.pontos[i],
            receber: {
                type: 'story',
                payload: {
                    op: 'capitulo',
                    id: c.id
                }
            },
            ir: falta?.lote !== undefined ? 'lote:' + falta.lote : 'mapa',
            acao: falta?.lote === undefined ? 'Ir' : obraRotulo(s, falta.lote)
        });
    });
    const lista = s.pioneer ? chapters : quests, q = quest(s), prontas = storyMissoes(s);
    if (prontas) add('desenvolvimento', {
        id: 'campanha',
        titulo: prontas > 1 ? prontas + ' objetivos cumpridos' : lista[s.reward],
        detalhe: prontas > 1 ? 'De "' + lista[s.reward] + '" a "' + lista[s.reward + prontas - 1] + '"' : 'Objetivo cumprido',
        atual: prontas,
        alvo: prontas,
        pronta: true,
        recursos: Array.from({
            length: prontas
        }, (_, k)=>missionReward({
                pioneer: s.pioneer,
                reward: s.reward + k
            }, true)).reduce((a, b)=>a.map((n, i)=>n + b[i])),
        aceleradores: prontas,
        itens: missionItemsAhead(s, prontas),
        receber: {
            type: 'reward',
            payload: {
                todas: true
            }
        }
    });
    if (q >= 0) add('desenvolvimento', {
        id: 'objetivo',
        titulo: lista[q],
        detalhe: 'Objetivo ' + (q + 1) + ' de ' + lista.length,
        recursos: missionReward({
            pioneer: s.pioneer,
            reward: q
        }, true),
        aceleradores: 1,
        ...s.pioneer ? jornadaDestino(s, q) : {
            ir: 'campanha',
            acao: 'Ir'
        },
        ...s.pioneer && q === 7 ? {
            atual: Math.min(30, s.trained),
            alvo: 30
        } : s.pioneer && q > 10 ? {
            atual: s.levels[0],
            alvo: q - 8
        } : {}
    });
    GOALS.forEach((g, i)=>{
        const m = goalState(s, i);
        if (m.alvo === undefined) return;
        add([
            'desenvolvimento',
            'desenvolvimento',
            'exercito',
            'economia'
        ][i], {
            id: 'meta' + i,
            titulo: 'Meta · ' + g.nome,
            detalhe: g.texto,
            atual: Math.min(m.valor, m.alvo),
            alvo: m.alvo,
            pronta: m.pronta,
            recursos: m.recursos,
            itens: {
                [m.item]: m.qtd
            },
            receber: {
                type: 'goal',
                payload: {
                    i
                }
            },
            ir: [
                'lote:0',
                'construir',
                s.levels[2] ? 'treinar' : 'lote:2',
                s.levels[8] ? 'pesquisa' : 'lote:8'
            ][i],
            acao: i === 2 && s.levels[2] ? 'Treinar' : 'Ir'
        });
    });
    const dia = s.activity?.daily || [], cats = [
        'economia',
        'desenvolvimento',
        'exercito',
        'desenvolvimento',
        'exploracao',
        'exploracao',
        'aliancas',
        'exploracao'
    ];
    const ir = [
        'recursos',
        'construir',
        s.levels[2] ? 'treinar' : 'lote:2',
        s.levels[8] ? 'pesquisa' : 'lote:8',
        'mapa',
        'mapa',
        'alianca',
        'mapa'
    ];
    const cabe = [
        true,
        true,
        true,
        s.levels[0] >= UNLOCKS[8].nivel,
        sum(s.army) > 0,
        sum(s.army) > 0,
        s.region.clan >= 0,
        sum(s.army) > 0
    ];
    if (s.levels[0] >= 2) dailyTasks.forEach((d, i)=>{
        if (!cabe[i]) return;
        const alvo = dailyGoal(s, i), atual = Math.min(alvo, dia[i] || 0);
        add(cats[i], {
            id: 'dia' + i,
            titulo: d[0],
            detalhe: 'Tarefa do dia · ' + d[2] + ' pontos',
            atual,
            alvo,
            recebida: atual >= alvo,
            ir: ir[i],
            acao: 'Ir',
            diaria: true
        });
    });
    if (activityReady(s)) add('opcionais', {
        id: 'baus',
        titulo: 'Baús de eventos',
        detalhe: activityReady(s) + ' prontos para receber',
        atual: 1,
        alvo: 1,
        ir: 'eventos',
        acao: 'Ver baús'
    });
    if (s.pioneer && !s.won && s.levels[2]) add('exploracao', {
        id: 'acampamento',
        titulo: 'Vença o acampamento próximo',
        detalhe: 'Guarda de 8 soldados, perto da estrada',
        ir: 'marcha:' + first.join(','),
        acao: 'Ir'
    });
    if (s.region.clan < 0 && s.levels[0] >= 2) add('aliancas', {
        id: 'entrar',
        titulo: 'Entre em uma aliança',
        detalhe: 'Opcional: ajuda em obras e reforços',
        ir: 'alianca',
        acao: 'Ver alianças'
    });
    const estilo = perfilItem('estilos', s.perfil?.estilo);
    if (estilo) estilo.ordens.forEach((o, k)=>{
        const atual = Math.min(o.alvo, o.valor(s));
        add('opcionais', {
            id: 'ordem' + k,
            titulo: o.texto,
            detalhe: 'Sugestão do estilo ' + estilo.nome + ' · sem prêmio',
            atual,
            alvo: o.alvo,
            recebida: atual >= o.alvo,
            ir: o.ir,
            acao: 'Ir'
        });
    });
    return JORNADA_CATEGORIAS.map((c)=>{
        const l = itens.filter((x)=>x.cat === c.id);
        return {
            ...c,
            itens: l,
            prontas: l.filter((x)=>x.pronta).length
        };
    }).filter((c)=>c.itens.length);
}
const jornadaProntas = (s)=>storyMissoes(s) + GOALS.filter((_, i)=>goalState(s, i).pronta).length + storyView(s).capitulos.filter((c)=>c.liberado && c.completo && !c.resgatado).length;
function protecaoView(s) {
    const escudo = Math.max(0, s.region.shield - s.t), tregua = Math.max(0, s.region.peace - s.t), iniciante = newcomer(s, s.t);
    const agressor = s.levels[0] < PVP.casteloMinimo && !iniciante;
    return {
        ativa: escudo > 0 || tregua > 0 || iniciante,
        iniciante,
        escudo,
        tregua,
        fim: Math.max(s.region.shield, s.region.peace),
        castelo: s.levels[0],
        casteloMinimo: PVP.casteloMinimo,
        volta: agressor ? s.region.hostil + PVP.agressaoMs : 0,
        agressaoHoras: PVP.agressaoMs / 3600000,
        foraDosMuros: storyMarchas(s).filter((j)=>j.kind !== 'back').reduce((n, j)=>n + sum(j.a || []), 0)
    };
}
function protecaoPerdas(s) {
    const p = protecaoView(s), r = [];
    if (p.escudo) r.push('Escudo da Paz');
    if (p.tregua) r.push('Trégua');
    if (p.iniciante) r.push('Proteção de iniciante, por ' + p.agressaoHoras + ' horas');
    return r;
}
const RESUMO_MINIMO_MS = 1800000;
function resumoAusencia(antes, depois) {
    const ausencia = depois.t - antes.t;
    if (!(ausencia >= RESUMO_MINIMO_MS)) return null;
    const ficou = new Set(depois.jobs.map((j)=>j.id)), fim = antes.jobs.filter((j)=>!ficou.has(j.id)), de = (k)=>fim.filter((j)=>j.kind === k);
    const r = {
        ausencia,
        obras: [
            ...new Set([
                ...de('build').filter((j)=>!j.demolition),
                ...agendaDe(antes)
            ].map((j)=>j.i))
        ].filter((i)=>depois.levels[i] > antes.levels[i]).map((i)=>({
                i,
                nivel: depois.levels[i]
            })),
        pesquisas: de('tech').map((j)=>({
                i: j.i,
                nivel: depois.tech[j.i]
            })),
        treinados: de('train').reduce((n, j)=>n + sum(j.a), 0),
        curados: de('heal').reduce((n, j)=>n + sum(j.a), 0),
        colunas: antes.jobs.filter((j)=>j.p && !depois.jobs.some((x)=>x.p && x.id === j.id)).length,
        producao: [
            0,
            1,
            2,
            3
        ].map((k)=>Math.max(0, collectable(depois, k) - collectable(antes, k))),
        ataques: depois.mail.filter((m)=>m.t > antes.t && m.defending && !m.sighted).length,
        cartas: (depois.post || []).filter((m)=>m.t > antes.t && !m.lido).length,
        escudoCaiu: antes.region.shield > antes.t && depois.region.shield <= depois.t
    };
    return {
        ...r,
        vazio: !r.obras.length && !r.pesquisas.length && !r.treinados && !r.curados && !r.colunas && !sum(r.producao) && !r.ataques && !r.cartas && !r.escudoCaiu
    };
}
const AJUDA = [
    {
        id: 'recursos',
        titulo: 'Recursos',
        arte: 'item_supplies',
        ir: 'recursos',
        acao: 'Ver recursos',
        texto: ()=>[
                'Madeira e comida sustentam obras e tropa; pedra e ferro entram nas construções maiores.',
                'A produção se acumula nas próprias construções. Toque no balão sobre elas, ou recolha tudo de uma vez.',
                'O Mercado troca o recurso que sobra pelo que falta, com uma taxa que diminui a cada nível e um limite por dia.',
                'O Armazém protege uma parte do estoque contra saques.'
            ]
    },
    {
        id: 'construcoes',
        titulo: 'Construções',
        arte: 'medal_build',
        ir: 'construir',
        acao: 'Abrir construções',
        texto: ()=>[
                'O castelo limita o nível de tudo: nenhuma construção passa dele.',
                'Obra com até ' + Math.round(FREE_SECONDS / 60) + ' minutos restantes pode ser concluída sem custo pelo medalhão GRÁTIS. O nível VIP amplia esse limite, mesmo com o VIP parado.',
                'Com o VIP ativo, o mesmo medalhão conclui treinamentos: cada fila separada, dentro do tempo do seu nível.',
                'A partir do castelo ' + RULES.obras.agendaCastelo + ', com os pedreiros ocupados, dá para agendar a próxima melhoria: ela é paga na hora e começa sozinha, mesmo com o jogo fechado. Cabem ' + RULES.obras.agenda + ' na agenda, ou ' + (RULES.obras.agenda + RULES.obras.agendaVip) + ' com o VIP ativo.',
                'Cancelar uma obra devolve ' + Math.round(ECONOMY.refundRate * 100) + '% dos recursos.'
            ]
    },
    {
        id: 'aceleracao',
        titulo: 'Acelerações',
        arte: 'item_speed300',
        ir: 'mochila',
        acao: 'Abrir mochila',
        texto: ()=>[
                'O medalhão dourado GRÁTIS só aparece quando a conclusão não custa nada.',
                'O botão azul Acelerar usa itens da sua mochila. O jogo não vende acelerações.',
                'Acelerações de construção, pesquisa, treino e cura só servem para a fila com o mesmo nome.'
            ]
    },
    {
        id: 'tropas',
        titulo: 'Tropas e hospital',
        arte: 'medal_army',
        ir: 'treinar',
        acao: 'Treinar',
        texto: ()=>[
                'Infantaria sai do Quartel. Arqueiros, cavalaria e cerco têm as próprias escolas.',
                'Parte de quem cai em combate volta ferida. O Hospital cura; sem leito, a pessoa se perde.',
                'Tropa consome comida. Se faltar, amplie as fazendas antes de treinar mais.'
            ]
    },
    {
        id: 'marchas',
        titulo: 'Marchas',
        arte: 'medal_map',
        ir: 'mapa',
        acao: 'Abrir mapa',
        texto: ()=>[
                'No mapa, toque em um bosque, campo ou jazida e escolha a tropa. Ela marcha, fica no ponto trabalhando e volta com a carga: mais gente rende mais, até o limite de frentes do ponto.',
                'O ponto é seu enquanto a tropa estiver nele, mas outro reino pode atacá-lo. Quem vence leva parte do colhido; quem perde volta com o que conseguir carregar. Os dois recebem relatório.',
                'Acampamentos têm guarda. A tela de marcha mostra a previsão do combate antes de você confirmar.',
                'Você pode chamar uma coluna de volta a qualquer momento. O relatório chega pelo correio.'
            ]
    },
    {
        id: 'cacadas',
        titulo: 'Caçadas',
        arte: 'medal_caca',
        ir: 'pavilhao',
        acao: 'Abrir pavilhão',
        texto: ()=>[
                'A partir do castelo ' + CACA.castelo + ', criaturas e bandos aparecem no mapa. Toque em uma delas: a tela mostra a guarda, a dificuldade, o vigor pedido e o que a vitória rende.',
                'Combate não tem sorte: a prévia é a conta que vale. A criatura ferida continua ferida, e outra investida logo em seguida encontra menos gente.',
                'Níveis mais altos ficam mais perto da serra e da capital. Os troféus viram materiais e itens no pavilhão.'
            ]
    },
    {
        id: 'vigor',
        titulo: 'Vigor',
        arte: 'medal_stamina',
        ir: 'vigor',
        acao: 'Ver vigor',
        texto: ()=>[
                'Só as caçadas gastam vigor. Ele volta sozinho, 1 ponto a cada ' + VIGOR.regeneraMs / 60000 + ' minutos, até ' + VIGOR.maximo + ', mesmo com o jogo fechado.',
                'O vigor fica reservado durante a marcha e só é gasto quando a luta acontece. Se o alvo sumir ou você voltar antes, ele não é cobrado.',
                'Poções passam do limite, até ' + VIGOR.teto + ', com ' + VIGOR.pocaoPorDia + ' pontos por dia.'
            ]
    },
    {
        id: 'chefes',
        titulo: 'Chefes do reino',
        arte: 'medal_trombeta',
        ir: 'pavilhao:chefes',
        acao: 'Ver chefes',
        texto: ()=>[
                'Gigantes e reis têm vida própria: o dano de cada assalto fica, e outros reinos também atacam.',
                'O prêmio segue a parte do dano que cada um causou, com faixas iguais para todos. Quem dá o último golpe não ganha mais por isso.',
                'Você pode reunir aliados para um assalto conjunto. O resultado e a partilha chegam pelo correio quando o encontro termina.'
            ]
    },
    {
        id: 'pesquisa',
        titulo: 'Pesquisa',
        arte: 'medal_book',
        ir: 'pesquisa',
        acao: 'Abrir Academia',
        texto: ()=>[
                'A Academia abre no castelo ' + UNLOCKS[8].nivel + '. Cada estudo melhora uma área da cidade ou da tropa e vale para sempre.',
                'Só um estudo por vez. Comece pelo que alivia o recurso que mais falta.'
            ]
    },
    {
        id: 'protecao',
        titulo: 'Proteção',
        arte: 'item_shield8',
        ir: 'protecao',
        acao: 'Ver proteção',
        texto: ()=>[
                'Cidade abaixo do castelo ' + PVP.casteloMinimo + ' que não saqueou ninguém nas últimas ' + PVP.agressaoMs / 3600000 + ' horas não pode ser saqueada.',
                'Escudo e trégua protegem a cidade, não as tropas que estão fora dela.',
                'Saquear outra cidade encerra a sua proteção na hora. O jogo sempre pede confirmação antes.'
            ]
    },
    {
        id: 'aliancas',
        titulo: 'Alianças',
        arte: 'medal_alliance',
        ir: 'alianca',
        acao: 'Ver alianças',
        texto: ()=>[
                'Aliança é opcional. Aliados encurtam obras, mandam reforços e dividem território.',
                'Nesta versão local, os outros reinos são conduzidos pelo jogo, e isso aparece no perfil deles.'
            ]
    },
    {
        id: 'inventario',
        titulo: 'Mochila e correio',
        arte: 'medal_bag',
        ir: 'mochila',
        acao: 'Abrir mochila',
        texto: ()=>[
                'Pacotes de recursos, acelerações e escudos ficam na mochila até você usar.',
                'Presentes chegam pelo correio e não somem enquanto não forem recebidos.'
            ]
    },
    {
        id: 'missoes',
        titulo: 'Jornada do reino',
        arte: 'medal_book',
        ir: 'missoes',
        acao: 'Abrir jornada',
        texto: ()=>[
                'A jornada reúne história, metas e tarefas do dia. Receber tudo paga cada recompensa uma única vez.',
                'Objetivos cumpridos fora de ordem contam do mesmo jeito.'
            ]
    },
    {
        id: 'identidade',
        titulo: 'Identidade e brasão',
        arte: 'medal_crown',
        ir: 'perfil',
        acao: 'Abrir perfil',
        texto: ()=>[
                'Nome, retrato, brasão, moldura e estilo podem ser trocados quando quiser, sem custo.',
                'O estilo de governo muda apenas o emblema e as sugestões. Não dá bônus nem fecha caminhos.',
                'A data de nascimento não é guardada: o aparelho registra só a faixa de idade, fora do perfil público.'
            ]
    }
];
const ajudaTema = (id)=>AJUDA.find((a)=>a.id === id);
function decide(s, c, old, privileged = false) {
    const key = JSON.stringify(c);
    if (c.type === 'admin' && !privileged) return {
        error: 'FORBIDDEN'
    };
    if (old) return old.key === key ? old : {
        error: 'REUSED_ID'
    };
    let r = {
        key,
        t: s.t,
        version: s.v
    };
    try {
        check(c.worldId === 'vale-01');
        check(s.v === c.expectedVersion, 'STALE_VERSION');
        let next = structuredClone(s);
        if (c.type === 'admin') {
            check(privileged, 'FORBIDDEN');
            r.detail = adminOrder(next, c.payload);
        } else act(next, c.type, c.payload);
        check(valid(next), 'SAVE');
        r.version = next.v;
        r.events = next.mail.slice(0, Math.max(0, next.mail.length - s.mail.length));
        r.changes = next.ledger.slice(s.ledger.length);
        compactHistory(next);
        for (const k of Object.keys(s))if (!Object.hasOwn(next, k)) delete s[k];
        Object.assign(s, next);
    } catch (e) {
        r = {
            key,
            t: s.t,
            version: s.v,
            error: e.message
        };
    }
    return r;
}
function valid(s, bot = false) {
    if (s.clockOffset !== undefined && !(Number.isSafeInteger(s.clockOffset) && s.clockOffset >= 0)) return false;
    if (s.veins !== undefined && !(s.veins && Object.values(s.veins).every((n)=>Number.isSafeInteger(n?.left) && n.left >= 0 && Number.isSafeInteger(n.t) && n.t >= 0))) return false;
    if (s.goals !== undefined && !(Array.isArray(s.goals) && s.goals.length === GOALS.length && s.goals.every((n, i)=>Number.isInteger(n) && n >= 0 && n <= GOALS[i].passos.length))) return false;
    const rival = bot && !s.human;
    if (s.story !== undefined && (rival || !validStory(s.story))) return false;
    if (s.perfil !== undefined && (rival || !validPerfil(s.perfil))) return false;
    if (s.cityName !== undefined && typeof s.cityName !== 'string') return false;
    if (s.vip !== undefined && (rival || !validVip(s.vip))) return false;
    if (s.post !== undefined && (rival || !validPost(s.post))) return false;
    if (s.avisoEscudo !== undefined && !Number.isSafeInteger(s.avisoEscudo)) return false;
    if (!Array.isArray(s.jobs) || !validVigor(s) || !validCaca(s) || !bot && !validCacadas(s)) return false;
    try {
        const nat = (n)=>Number.isSafeInteger(n) && n >= 0;
        if (!s || !Array.isArray(s.bots) || s.bots.length !== (bot ? 0 : 12) || !s.bots.every((b)=>valid(b, true) && b.next > s.t)) return false;
        if (![
            s.t,
            s.start,
            s.aid,
            s.id,
            s.boost,
            s.reward,
            s.trained,
            s.healed,
            s.next
        ].every(nat) || !s.used || typeof s.used !== 'object') return false;
        if (!Array.isArray(s.base) || s.base.length !== 2 || !s.base.every((n)=>nat(n) && n < size)) return false;
        if (!bot && !validPositions(s)) return false;
        let cup = s.cup;
        if (!cup || !nat(cup.start) || cup.start > s.t || !Array.isArray(cup.entries) || !Array.isArray(cup.attempts) || !Array.isArray(cup.totals) || cup.totals.length !== 13 || !cup.totals.every(nat) || ![
            cup.owner,
            cup.winner,
            ...cup.entries,
            ...cup.attempts
        ].every((i)=>Number.isInteger(i) && i >= -1 && i <= 12)) return false;
        if (!validImperial(s)) return false;
        if (!bot) {
            let ids = governors(s).flatMap((b)=>b.estates.lands.map((d)=>String(d.p)));
            if (new Set(ids).size !== ids.length) return false;
        }
        if (!bot && s.bots.some((b)=>b.t > s.t)) return false;
        if (!bot && cup.towers !== undefined && !(Array.isArray(cup.towers) && cup.towers.length === 2 && cup.towers.every((t, p)=>nat(t.since) && Number.isInteger(t.owner) && t.owner >= -1 && t.owner <= 12 && (t.owner < 0 || governors(s)[t.owner].jobs.some((j)=>j.action === 'capital' && j.kind === 'hold' && j.post === p + 1))))) return false;
        if (!bot && cup.owner >= 0 && !governors(s)[cup.owner].jobs.some((j)=>j.action === 'capital' && j.kind === 'hold' && !j.post)) return false;
        if (!s.region || !(s.region.clan === -1 || Number.isSafeInteger(s.region.clan) && s.region.clan >= 0) || !Object.keys(district(0)).every((k)=>[
                'xp',
                'talents',
                'gear'
            ].includes(k) ? Array.isArray(s.region[k]) && s.region[k].length === 4 && s.region[k].every(nat) : k === 'points' || k === 'tech' || k === 'clan' || nat(s.region[k])) || s.region.points.length !== 2 || !s.region.points.every(nat) || !(s.region.given === undefined || nat(s.region.given)) || ![
            'golpe',
            'queda',
            'reparo'
        ].every((k)=>s.region[k] === undefined || nat(s.region[k])) || !(s.region.tech === undefined || s.region.tech.length === 2 && s.region.tech.every((c)=>c.length === 2 && c.every((v)=>nat(v) && v <= 20))) || s.region.breach > 100 * s.levels[12] || s.region.talents.some((v)=>v > talentLimit(s))) return false;
        if (![
            ...s.jobs,
            ...s.mail
        ].every(validRecord)) return false;
        const arr = (a, n)=>Array.isArray(a) && a.length === n && Array.from(a).every((v)=>Number.isSafeInteger(v) && v >= 0);
        return s && s.schema === 3 && s.mapRevision === mapRevision && s.economyRevision === ECONOMY.revision && nat(s.lordXP) && s.lordXP <= lordXPFor(LORD_MAX) && nat(s.lordClaimed) && s.lordClaimed <= Math.floor(lordLevel(s) / 5) && validInventory(s) && validAudit(s) && nat(s.dailyNext) && nat(s.dailyStep) && s.dailyStep < dailyItems.length && validCourt(s, bot) && validLayout(s) && validStructures(s) && validBuffs(s) && (bot || validAlliances(s)) && validGear(s) && validEstate(s) && validStrategy(s) && validAgenda(s) && Object.keys(initial(0)).every((k)=>Object.hasOwn(s, k)) && Number.isSafeInteger(s.t) && nat(s.v) && s.start <= s.t && arr(s.stockCarry, 4) && arr(s.held, names.length) && Number.isSafeInteger(s.traps) && s.traps >= 0 && arr(s.tier, 4) && arr(s.branch, 3) && s.branch.every((b)=>b <= 2) && s.tier.every((t)=>t >= 1 && t <= MAX_TIER) && s.stockCarry.every((n)=>n < 10) && s.jobs.filter((j)=>j.kind === 'build').every((j)=>[
                'build',
                'build2',
                'build3'
            ].slice(0, buildLimit(s)).includes(j.q) && (j.demolition === true ? Number.isInteger(j.i) && j.i > 0 && j.i < names.length && s.levels[j.i] === j.from && j.from > 0 && j.cost.every((v)=>v === 0) : j.demolition === undefined && Number.isInteger(j.i) && j.i >= 0 && j.i < names.length && s.levels[j.i] < MAX_LEVEL)) && new Set(s.jobs.filter((j)=>j.kind === 'build').map((j)=>j.i)).size === s.jobs.filter((j)=>j.kind === 'build').length && new Set(s.jobs.map((j)=>j.id)).size === s.jobs.length && new Set(s.jobs.map((j)=>j.q)).size === s.jobs.length && s.jobs.every((j)=>j.id <= s.id && j.end >= j.start && (j.kind === 'build' ? [
                'build',
                'build2',
                'build3'
            ].includes(j.q) : j.kind === 'train' ? j.q === 'train' + j.i : j.kind === 'tech' || j.kind === 'heal' || j.kind === 'trap' || j.kind === 'forge' ? j.q === j.kind && (j.kind !== 'trap' || Number.isSafeInteger(j.n) && j.n > 0) && (j.kind !== 'forge' || validForge(j)) : officers.includes(j.q))) && (s.demolitionPeaks === undefined || arr(s.demolitionPeaks, names.length) && s.demolitionPeaks.every((n)=>n <= MAX_LEVEL)) && arr(s.levels, names.length) && s.levels[0] >= 1 && s.levels.every((v)=>v <= s.levels[0] && v <= MAX_LEVEL) && [
            s.army,
            s.r,
            s.stock,
            s.hurt,
            s.pending,
            s.dead
        ].every((a)=>arr(a, 4)) && arr(s.tech, research.length) && s.tech.every((v, i)=>v <= researchLimit(s, i)) && validActivity(s) && s.r.every((v)=>v <= cap(s)) && [
            s.mail,
            s.ledger,
            s.jobs,
            s.fav
        ].every(Array.isArray) && s.jobs.every((j)=>[
                'out',
                'back',
                'hold',
                'heal',
                'tech',
                'build',
                'train',
                'trap',
                'forge'
            ].includes(j.kind) && Number.isSafeInteger(j.end) && j.end >= s.t && arr(j.cost, 4) && (!j.a || arr(j.a, 4)) && (j.post === undefined || [
                0,
                1,
                2
            ].includes(j.post))) && s.fav.every((p)=>arr(p, 2) && p.every((n)=>n < size)) && s.mail.every((m)=>arr(m.p, 2) && arr(m.a, 4));
    } catch  {
        return false;
    }
}
function migrateSafe(raw) {
    try {
        return migrate(structuredClone(raw));
    } catch  {
        return raw;
    }
}
let clockSkewMemoria = 0;
function gameNow(savedT, offset = 0, clock = Date.now) {
    const real = clock() + offset;
    let skew = clockSkewMemoria;
    try {
        if (localStorage.clockSkew !== undefined) skew = Number(localStorage.clockSkew) || 0;
    } catch  {}
    if (real >= savedT) skew = 0;
    else if (real + skew < savedT) skew = savedT - real;
    clockSkewMemoria = skew;
    try {
        localStorage.clockSkew = String(skew);
    } catch  {}
    return real + skew;
}
class LocalGateway {
    listeners = new Set();
    #offlineAdmin = false;
    adminAllowed() {
        return DEV_TOOLS.habilitado && this.#offlineAdmin;
    }
    async adminLogin(_key = '') {
        this.#offlineAdmin = DEV_TOOLS.habilitado;
        return this.#offlineAdmin;
    }
    async adminLogout() {
        this.#offlineAdmin = false;
    }
    async adminData() {
        check(this.adminAllowed(), 'FORBIDDEN');
        const s = await this.obterEstado();
        check(this.adminAllowed(), 'FORBIDDEN');
        return adminOverview(s);
    }
    db;
    classic;
    onRecover;
    onReturn;
    clock;
    constructor(classic = localStorage.classic === '1', clock = ()=>Date.now()){
        this.classic = classic;
        this.clock = clock;
        this.db = new Promise((ok, no)=>{
            const r = indexedDB.open(classic ? 'Valedouro1' : 'CoroasVale', 1);
            r.onupgradeneeded = ()=>r.result.createObjectStore('data');
            r.onsuccess = ()=>ok(r.result);
            r.onerror = ()=>no(r.error);
        });
    }
    assinarEventos(cb) {
        this.listeners.add(cb);
        return ()=>{
            this.listeners.delete(cb);
        };
    }
    obterEstado() {
        return this.run().then((v)=>v.s);
    }
    enviarComando(c) {
        return this.run(c);
    }
    async run(c = null, replace = null) {
        let db = await this.db;
        return new Promise((ok, no)=>{
            let tx = db.transaction('data', 'readwrite'), o = tx.objectStore('data'), get = o.get('world'), bak = o.get('backup'), recovered = null, retorno = null, old = o.get(c ? 'cmd' + c.commandId : 'backup'), receiptOrder = o.get('receiptOrder'), s, r;
            receiptOrder.onsuccess = ()=>{
                try {
                    let raw = get.result, t = this.clock();
                    const chosen = replace === 'backup' ? old.result : replace || (raw ? raw : this.classic ? newWorld(t) : pioneerWorld(t));
                    const ready = (source)=>{
                        const w = migrate(structuredClone(source));
                        check(valid(w), 'SAVE');
                        return w;
                    };
                    let source = chosen;
                    try {
                        s = ready(chosen);
                    } catch (error) {
                        if (replace || !raw) throw error;
                        const fixed = repairSave(migrateSafe(raw), bak.result ? migrateSafe(bak.result) : null);
                        if (fixed) {
                            s = fixed.world;
                            recovered = fixed.notes;
                        } else {
                            s = ready(bak.result);
                            recovered = [
                                'cópia anterior'
                            ];
                        }
                        source = structuredClone(s);
                    }
                    t = gameNow(s.t, s.clockOffset || 0, this.clock);
                    let layoutAdded = ensureLayout(s);
                    let v = s.v;
                    const antes = raw && !replace && t - s.t >= RESUMO_MINIMO_MS ? structuredClone(s) : null;
                    try {
                        simulate(s, t);
                        check(valid(s), 'SAVE');
                    } catch (error) {
                        console.error('Simulação refeita em modo seguro', error);
                        s = ready(source);
                        layoutAdded = ensureLayout(s);
                        v = s.v;
                        simulate(s, t, true);
                        if (!valid(s)) {
                            const fixed = repairSave(s);
                            check(fixed, 'SAVE');
                            s = fixed.world;
                        }
                        recovered = [
                            ...recovered || [],
                            'simulação'
                        ];
                    }
                    if (antes) retorno = resumoAusencia(antes, s);
                    if (c) {
                        r = decide(s, c, old.result, this.adminAllowed());
                        if (!old.result) {
                            o.put(r, 'cmd' + c.commandId);
                            const order = Array.isArray(receiptOrder.result) ? receiptOrder.result : [];
                            order.push(c.commandId);
                            while(order.length > 512)o.delete('cmd' + order.shift());
                            o.put(order, 'receiptOrder');
                        }
                    }
                    compactHistory(s);
                    check(valid(s), 'SAVE');
                    if (recovered && raw) {
                        o.put(raw, 'quarantine');
                        const log = o.get('recoveryLog'), entry = {
                            t,
                            notes: recovered.slice(0, 30),
                            faults: simFaults.slice(-5)
                        };
                        log.onsuccess = ()=>o.put([
                                ...Array.isArray(log.result) ? log.result : [],
                                entry
                            ].slice(-20), 'recoveryLog');
                    }
                    if (recovered || !raw || raw.branch === undefined || raw.traps === undefined || raw.tier === undefined || raw.held === undefined || raw.stockCarry === undefined || t - raw.t >= 60000 || layoutAdded || raw.vip?.versao !== s.vip?.versao || !!raw.perfil !== !!s.perfil || raw.story?.versao !== s.story?.versao || raw.cityLayoutRevision !== CITY_LAYOUT_REVISION || raw.economyRevision !== ECONOMY.revision || raw.lordXP === undefined || raw.activity?.dayLevel === undefined || raw.schema !== 3 || raw.mapRevision !== mapRevision || raw.inventory === undefined || raw.audit === undefined || raw.dailyNext === undefined || raw.dailyStep === undefined || raw.activity === undefined || raw.strategy === undefined || raw.court === undefined || raw.royalRole === undefined || raw.imperialHistory === undefined || raw.cup?.lastDispatch === undefined || raw.cup?.events === undefined || v !== s.v || replace || raw.bots.some((b, i)=>b.next !== s.bots[i].next || b.v !== s.bots[i].v)) {
                        if (raw) {
                            try {
                                if (valid(migrate(structuredClone(raw)))) o.put(raw, 'backup');
                            } catch  {}
                        }
                        o.put(s, 'world');
                    }
                } catch (e) {
                    tx.abort();
                    no(e);
                }
            };
            tx.oncomplete = ()=>{
                if (recovered) {
                    console.error('Partida recuperada', recovered);
                    this.onRecover?.(recovered);
                }
                if (retorno && !retorno.vazio) this.onReturn?.(retorno);
                ok({
                    s,
                    r
                });
                this.listeners.forEach((cb)=>{
                    try {
                        cb(s);
                    } catch (e) {
                        console.error('Erro de interface', e);
                    }
                });
            };
            tx.onabort = ()=>no(Error('SAVE'));
        });
    }
}
