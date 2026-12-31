const RULES_VERSION = '2027-01-07.1';
const deepFreeze = (o)=>{
    for (const v of Object.values(o))if (v && typeof v === 'object') deepFreeze(v);
    return Object.freeze(o);
};
const RULES = deepFreeze({
    versao: RULES_VERSION,
    safra: {
        treino: [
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
        ],
        manutencao: [
            1,
            1,
            2,
            2
        ],
        leitos: 500,
        protecaoPorEstudo: .05,
        missoes: {
            ate: 19,
            inicial: [
                70,
                50,
                30,
                0
            ],
            capitulo: [
                1500,
                1250,
                900,
                450
            ],
            classica: [
                40,
                40,
                20,
                5
            ]
        },
        estudo: {
            base: [
                90,
                100,
                40,
                10
            ],
            cresce: 1.45,
            segundos: [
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
            ],
            passo: 10800
        },
        horas: 12,
        pesos: [
            1,
            1,
            6,
            12
        ],
        producao: [
            {
                1: 1,
                5: 1.18,
                10: 1.38,
                20: 1.55,
                30: 1.65,
                40: 1.78
            },
            {
                1: 1,
                5: 1.25,
                10: 1.55,
                20: 1.85,
                30: 2,
                40: 2.2
            },
            {
                1: 1,
                10: 1.1,
                20: 1.23,
                30: 1.36,
                40: 1.52
            },
            {
                1: 1,
                15: 1.09,
                25: 1.2,
                40: 1.45
            }
        ],
        retornoHoras: {
            1: 12,
            10: 48,
            15: 96,
            20: 168,
            25: 240,
            30: 360,
            35: 480,
            40: 600
        },
        duracao: {
            3: 1,
            4: 5,
            5: 10,
            7: 7,
            10: 4.5,
            15: 3.8,
            20: 2.7,
            25: 2.25,
            30: 1.91,
            35: 1.98,
            40: 1.9
        },
        baseCastelo: [
            0,
            0,
            0,
            0,
            1800,
            97200,
            99000,
            100800,
            102600,
            104400,
            108000
        ],
        reservaHoras: 2,
        curaMax: .7,
        coleta: {
            1: 1,
            10: 1,
            20: 1.15,
            30: 1.28,
            40: 1.4
        }
    },
    abastecimento: {
        minimo: [
            18000,
            18000,
            10000,
            8000
        ],
        obras: [
            2.2,
            2.2,
            4,
            12
        ],
        protecao: [
            4,
            4,
            2,
            2
        ],
        premioMeta: [
            .35,
            .4,
            .45,
            .5,
            .55,
            .65,
            .75,
            .85,
            .95
        ],
        pocoMinimo: [
            180,
            180,
            55,
            30
        ],
        cargaDiaria: 24
    },
    legado: {
        castelo: 40,
        dias: 7,
        etapas: 6,
        desconto: .08,
        projetos: [
            {
                nome: 'Estrada dos mercadores',
                efeito: 'Carga das marchas',
                alvo: 'carga',
                custo: [
                    22000000,
                    22000000,
                    3200000,
                    1200000
                ]
            },
            {
                nome: 'Casa dos cirurgiões',
                efeito: 'Tempo de cura',
                alvo: 'heal',
                custo: [
                    14000000,
                    29000000,
                    1800000,
                    1700000
                ]
            },
            {
                nome: 'Arquivo dos mestres',
                efeito: 'Tempo de pesquisa',
                alvo: 'tech',
                custo: [
                    19000000,
                    21000000,
                    2800000,
                    2400000
                ]
            }
        ]
    },
    combate: {
        arqueiros: {
            minimo: .4,
            ataque: .09,
            exposicao: .08,
            cavalaria: .06
        },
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
        sustentoPorDegrau: .12,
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
        pesoPorCasa: 4,
        batedor: 3
    },
    cerco: {
        cenaMs: 7000,
        fogoMs: 2700000,
        obraMs: 900000
    },
    reino: {
        lado: 384,
        raioImperial: 58,
        porta: [
            42,
            2,
            30,
            30
        ],
        divisa: {
            torcao: 14,
            larga: 46,
            fina: 17,
            capital: 40
        },
        pontosRareiam: 6.4,
        acampamentos: {
            folga: 3,
            castelo: 3
        },
        cidade: {
            folga: 4,
            pontos: 30,
            criaturas: 8,
            campo: .5
        },
        vagas: 600,
        castelosIa: 60,
        ingresso: {
            folga: 6,
            posto: 9,
            bosque: 8,
            vizinhanca: 26,
            vizinhos: 3,
            candidatos: 14,
            tentativas: 6000
        }
    },
    mapa: {
        regioes: [
            {
                nome: 'Terras do Reino',
                raio: 62,
                sede: 24,
                guarda: 1,
                material: 1
            },
            {
                nome: 'Marcas',
                raio: 104,
                sede: 50,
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
    conselho: {
        cores: [
            '#ffb5a3',
            '#ffd479',
            '#89e6be',
            '#96d7ff',
            '#d0b4ff',
            '#ffacd8',
            '#eff2f8'
        ],
        idiomas: [
            'Português',
            'Español',
            'English',
            'Français',
            'Deutsch',
            'Italiano',
            'Multilíngue'
        ],
        acessos: [
            'Por pedido',
            'Aberta',
            'Só convite'
        ],
        emblemas: [
            'medal_crown',
            'medal_army',
            'medal_alliance',
            'medal_city'
        ],
        funcoes: [
            'Convites',
            'Admissão',
            'Expulsão',
            'Diplomacia',
            'Pesquisa',
            'Torres',
            'Identidade'
        ],
        estudos: [
            'Comércio',
            'Engenharia',
            'Instrução',
            'Fortificação',
            'Domínio',
            'Cooperação'
        ],
        pais: [
            -1,
            0,
            0,
            -1,
            3,
            3
        ],
        efeitos: [
            'tempo de pesquisa',
            'tempo de obra',
            'tempo de treino',
            'defesa',
            'torre adicional',
            'segundos de ajuda'
        ],
        niveis: 3,
        estudoMs: 900000,
        estudoCusto: [
            100,
            100,
            30,
            0
        ],
        taxa: 2,
        ajuda: 15,
        estudoAjuda: 60000,
        apoios: 5,
        vigiaMs: 3600000,
        intervaloVigia: 21600000,
        torreCusto: [
            200,
            200,
            60,
            0
        ],
        torreMs: 1800000,
        raio: 4,
        vida: 3,
        defesa: 5,
        reparo: [
            100,
            100,
            30,
            0
        ],
        ataque: [
            100,
            200,
            20,
            0
        ],
        soldados: 100,
        alcance: 12,
        cercoMs: 3600000,
        obraAjuda: 300000,
        lotes: 3,
        intervalo: 900000,
        doacoes: 6,
        meta: [
            2,
            6
        ],
        peso: 5,
        premio: [
            5,
            20
        ],
        maxAjudas: 10,
        creditoAjuda: 2,
        creditoChat: 2,
        edicaoMs: 86400000
    },
    alianca: {
        mutirao: {
            minimo: 3,
            castelo: 8,
            permanencia: 86400000,
            segundos: 60
        },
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
        nivelAcima: 14,
        combateMs: 7000,
        leves: .35,
        ferir: {
            comum: 1,
            encontro: .97
        },
        local: {
            retratoMs: 10800000,
            memoriaMs: 43200000,
            pisoCastelo: .8,
            patamarMaximo: 99,
            raio: [
                14,
                36
            ],
            parteIA: 12,
            soltas: .6,
            dificuldade: [
                [
                    .07,
                    .27
                ],
                [
                    .38,
                    .62
                ],
                [
                    .68,
                    .94
                ],
                [
                    1.05,
                    1.4
                ]
            ],
            partes: {
                garantida: [
                    30,
                    70,
                    0,
                    0
                ],
                comum: [
                    10,
                    42,
                    32,
                    16
                ]
            },
            livre: [
                1,
                40,
                1.6
            ]
        },
        forca: [
            .62,
            2.6
        ],
        cauda: [
            28,
            .25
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
                    1,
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
                    1,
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
                    1,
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
                    1,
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
            vitorias: 3,
            fator: 3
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
                id: 'march25',
                n: 1,
                custo: {
                    presa: 8
                },
                semana: 4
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
                    800,
                    800,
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
                acelerador: 6
            },
            {
                recursos: [
                    10000,
                    10000,
                    4000,
                    1000
                ],
                acelerador: 9
            },
            {
                recursos: [
                    16000,
                    16000,
                    6000,
                    2000
                ],
                acelerador: 15
            }
        ]
    },
    senhor: {
        aceleracaoInicial: [
            .25,
            .5,
            .75,
            1,
            1.5,
            2
        ]
    },
    obras: {
        agendaCastelo: 4,
        agenda: 2,
        agendaVip: 1
    },
    gratis: {
        segundosBase: 60,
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
                fator: 1,
                folego: true
            },
            heal: {
                vip: 'ativo',
                fator: 1,
                folego: true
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
    territorio: {
        regioes: [
            {
                castelo: 1,
                nome: 'Recinto do castelo'
            },
            {
                castelo: 8,
                nome: 'Terraços do Carvalho'
            },
            {
                castelo: 10,
                nome: 'Baixada dos Lagos'
            }
        ]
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
                gratisSeg: 120,
                producao: .02,
                diario: {
                    speed300: 1
                }
            },
            {
                n: 2,
                pontos: 400,
                gratisSeg: 150,
                producao: .03,
                diario: {
                    speed300: 1,
                    wood100: 1
                }
            },
            {
                n: 3,
                pontos: 1000,
                gratisSeg: 180,
                producao: .04,
                diario: {
                    speed300: 1,
                    wood100: 1,
                    food100: 1
                }
            },
            {
                n: 4,
                pontos: 1900,
                gratisSeg: 240,
                producao: .05,
                diario: {
                    speed300: 2,
                    wood100: 2,
                    food100: 2
                }
            },
            {
                n: 5,
                pontos: 3300,
                gratisSeg: 300,
                producao: .06,
                diario: {
                    speed300: 2,
                    wood500: 1,
                    food500: 1
                }
            },
            {
                n: 6,
                pontos: 5400,
                gratisSeg: 360,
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
                pontos: 8500,
                gratisSeg: 480,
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
                pontos: 13200,
                gratisSeg: 600,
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
                pontos: 20200,
                gratisSeg: 720,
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
                pontos: 30800,
                gratisSeg: 840,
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
                    45,
                    50,
                    55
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
            },
            conquista: {
                pontos: 15,
                ciclo: 'unica',
                nome: 'Conquista do reino'
            },
            evento: {
                pontos: 15,
                ciclo: 'semana',
                nome: 'Invasão repelida'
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
        speed30: 4,
        speed300: 3,
        build900: 2,
        train900: 1,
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
        chefesAusenciaMs: 7776000000,
        chefesHistoricoMs: 1209600000,
        repouso: [
            {
                ate: 604800000,
                passo: 0
            },
            {
                ate: 2592000000,
                passo: 43200000
            },
            {
                ate: 7776000000,
                passo: 172800000
            },
            {
                ate: 31536000000,
                passo: 604800000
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
const ARVORES = [
    {
        id: 'economia',
        nome: 'Economia',
        texto: 'O que a terra dá, quanto se guarda e quanto chega do mapa.'
    },
    {
        id: 'desenvolvimento',
        nome: 'Desenvolvimento',
        texto: 'Obras, estudos e medicina: a cidade cresce mais depressa.'
    },
    {
        id: 'militar',
        nome: 'Militar',
        texto: 'Ataque e resistência de cada classe, treino e cerco.'
    },
    {
        id: 'defesa',
        nome: 'Defesa',
        texto: 'Muralha, guarnição, armadilhas e vigilância.'
    },
    {
        id: 'logistica',
        nome: 'Logística',
        texto: 'Marchas maiores, mais rápidas e mais carregadas.'
    },
    {
        id: 'maestrias',
        nome: 'Maestrias',
        texto: 'Especializações de fim de jogo. Poucos reinos completam todas.'
    }
];
const ESTUDO_EFEITOS = {
    recurso0: {
        texto: 'produção de madeira',
        sinal: 1,
        teto: .2
    },
    recurso1: {
        texto: 'produção de comida',
        sinal: 1,
        teto: .2
    },
    recurso2: {
        texto: 'produção de pedra',
        sinal: 1,
        teto: .25
    },
    recurso3: {
        texto: 'produção de ferro',
        sinal: 1,
        teto: .25
    },
    producao: {
        texto: 'produção de todos os recursos',
        sinal: 1,
        teto: .1
    },
    acumulo: {
        texto: 'tempo de produção acumulada na cidade',
        sinal: 1,
        teto: .5
    },
    coleta: {
        texto: 'velocidade de coleta no mapa',
        sinal: 1,
        teto: .3
    },
    custoObra: {
        texto: 'custo das obras',
        sinal: -1,
        teto: .1
    },
    custoPesquisa: {
        texto: 'custo das pesquisas',
        sinal: -1,
        teto: .15
    },
    custoCura: {
        texto: 'custo da cura',
        sinal: -1,
        teto: .3
    },
    custoTreino: {
        texto: 'custo do treinamento',
        sinal: -1,
        teto: .15
    },
    leitos: {
        texto: 'leitos nos hospitais',
        sinal: 1,
        teto: .2
    },
    tributos: {
        texto: 'tributos dos fortes',
        sinal: 1,
        teto: .5
    },
    ataque0: {
        texto: 'ataque da infantaria',
        sinal: 1,
        teto: .12
    },
    ataque1: {
        texto: 'ataque dos arqueiros',
        sinal: 1,
        teto: .12
    },
    ataque2: {
        texto: 'ataque da cavalaria',
        sinal: 1,
        teto: .12
    },
    ataque3: {
        texto: 'ataque do cerco',
        sinal: 1,
        teto: .2
    },
    resistencia0: {
        texto: 'defesa e vida da infantaria',
        sinal: 1,
        teto: .1
    },
    resistencia1: {
        texto: 'defesa e vida dos arqueiros',
        sinal: 1,
        teto: .1
    },
    resistencia2: {
        texto: 'defesa e vida da cavalaria',
        sinal: 1,
        teto: .1
    },
    muralha: {
        texto: 'integridade da muralha',
        sinal: 1,
        teto: .3
    },
    guarnicao: {
        texto: 'defesa das tropas na cidade',
        sinal: 1,
        teto: .15
    },
    armadilhas: {
        texto: 'dano das armadilhas',
        sinal: 1,
        teto: .4
    },
    reparo: {
        texto: 'custo do reparo da muralha',
        sinal: -1,
        teto: .4
    },
    vigia: {
        texto: 'de alcance da Torre de vigia contra ataques',
        sinal: 1,
        teto: 5,
        unidade: 'nivel'
    },
    contraespionagem: {
        texto: 'da Torre de vigia contra espiões',
        sinal: 1,
        teto: 5,
        unidade: 'nivel'
    },
    espionagem: {
        texto: 'da Torre de vigia ao espionar',
        sinal: 1,
        teto: 5,
        unidade: 'nivel'
    },
    carga: {
        texto: 'carga das marchas',
        sinal: 1,
        teto: .2
    },
    marcha: {
        texto: 'tropas por marcha',
        sinal: 1,
        teto: .15
    },
    despojo: {
        texto: 'recursos trazidos de caçadas',
        sinal: 1,
        teto: .3
    },
    taxa: {
        texto: 'na taxa do Mercado',
        sinal: -1,
        teto: .05,
        unidade: 'pontos'
    },
    convocacao: {
        texto: 'tropas em ataque conjunto',
        sinal: 1,
        teto: .3
    },
    criatura: {
        texto: 'ataque contra criaturas e chefes',
        sinal: 1,
        teto: .15
    }
};
const ACADEMIA = [
    {
        id: 'logistica',
        nome: 'Logística',
        arvore: 4,
        lugar: [
            1,
            0
        ],
        arte: 'pesquisa_0',
        texto: 'Mais marchas ao mesmo tempo; depois disso, carga e velocidade.',
        academia: 1,
        maximo: 8
    },
    {
        id: 'economia',
        nome: 'Economia',
        arvore: 0,
        lugar: [
            1,
            0
        ],
        arte: 'pesquisa_1',
        texto: 'Tudo o que a cidade produz rende mais.',
        academia: 1,
        maximo: 40
    },
    {
        id: 'taticas',
        nome: 'Táticas militares',
        arvore: 2,
        lugar: [
            1,
            0
        ],
        arte: 'pesquisa_2',
        texto: 'Doutrina geral: ataque e defesa de todas as tropas.',
        academia: 1,
        maximo: 40
    },
    {
        id: 'arquitetura',
        nome: 'Arquitetura',
        arvore: 1,
        lugar: [
            1,
            0
        ],
        arte: 'pesquisa_3',
        texto: 'Obras terminam mais cedo.',
        exige: [
            [
                1,
                1
            ]
        ],
        academia: 2,
        maximo: 10
    },
    {
        id: 'instrucao',
        nome: 'Instrução',
        arvore: 2,
        lugar: [
            0,
            1
        ],
        arte: 'pesquisa_4',
        texto: 'Recrutas ficam prontos mais cedo.',
        exige: [
            [
                2,
                1
            ]
        ],
        academia: 2,
        maximo: 10
    },
    {
        id: 'medicina',
        nome: 'Medicina',
        arvore: 1,
        lugar: [
            2,
            1
        ],
        arte: 'pesquisa_5',
        texto: 'Feridos voltam mais cedo ao quartel.',
        exige: [
            [
                4,
                1
            ]
        ],
        academia: 3,
        maximo: 10
    },
    {
        id: 'erudicao',
        nome: 'Erudição',
        arvore: 1,
        lugar: [
            0,
            1
        ],
        arte: 'pesquisa_6',
        texto: 'A própria Academia trabalha mais depressa.',
        exige: [
            [
                3,
                2
            ]
        ],
        academia: 2,
        maximo: 10
    },
    {
        id: 'estradas',
        nome: 'Estradas militares',
        arvore: 4,
        lugar: [
            0,
            1
        ],
        arte: 'pesquisa_7',
        texto: 'Marchas chegam mais cedo.',
        exige: [
            [
                0,
                1
            ]
        ],
        academia: 2,
        maximo: 10
    },
    {
        id: 'cofres',
        nome: 'Cofres',
        arvore: 0,
        lugar: [
            2,
            1
        ],
        arte: 'pesquisa_8',
        texto: 'O armazém esconde mais do que um saque alcança.',
        exige: [
            [
                1,
                3
            ]
        ],
        academia: 2,
        maximo: 10
    },
    {
        id: 'armadilhas',
        nome: 'Engenharia de armadilhas',
        arvore: 3,
        lugar: [
            2,
            0
        ],
        arte: 'pesquisa_9',
        texto: 'Cabem mais armadilhas no fosso.',
        exige: [
            [
                2,
                3
            ]
        ],
        academia: 2,
        maximo: 10
    },
    {
        id: 'maestria_infantaria',
        nome: 'Maestria de infantaria',
        arvore: 5,
        lugar: [
            0,
            0
        ],
        arte: 'pesquisa_10',
        texto: 'Ataque e vida da infantaria.',
        exige: [
            [
                2,
                10
            ]
        ],
        academia: 21,
        maximo: 10
    },
    {
        id: 'maestria_arqueiros',
        nome: 'Maestria de arqueiros',
        arvore: 5,
        lugar: [
            1,
            0
        ],
        arte: 'pesquisa_11',
        texto: 'Ataque e vida dos arqueiros.',
        exige: [
            [
                2,
                10
            ]
        ],
        academia: 23,
        maximo: 10
    },
    {
        id: 'maestria_cavalaria',
        nome: 'Maestria de cavalaria',
        arvore: 5,
        lugar: [
            2,
            0
        ],
        arte: 'pesquisa_12',
        texto: 'Ataque e vida da cavalaria.',
        exige: [
            [
                2,
                10
            ]
        ],
        academia: 25,
        maximo: 10
    },
    {
        id: 'maestria_cerco',
        nome: 'Maestria de cerco',
        arvore: 5,
        lugar: [
            2,
            1
        ],
        arte: 'pesquisa_13',
        texto: 'Ataque e vida das máquinas de cerco.',
        exige: [
            [
                2,
                15
            ]
        ],
        academia: 28,
        maximo: 10
    },
    {
        id: 'medicina_campanha',
        nome: 'Medicina de campanha',
        arvore: 5,
        lugar: [
            0,
            1
        ],
        arte: 'pesquisa_14',
        texto: 'Hospitais de guerra: mais leitos.',
        exige: [
            [
                5,
                5
            ]
        ],
        academia: 26,
        maximo: 10
    },
    {
        id: 'logistica_imperial',
        nome: 'Logística imperial',
        arvore: 5,
        lugar: [
            1,
            1
        ],
        arte: 'pesquisa_15',
        texto: 'Colunas maiores em cada marcha.',
        exige: [
            [
                7,
                3
            ]
        ],
        academia: 29,
        maximo: 10
    },
    {
        id: 'agricultura',
        nome: 'Agricultura',
        arvore: 0,
        lugar: [
            0,
            1
        ],
        arte: 'pesquisa_16',
        texto: 'Rodízio de campos e moinhos: as fazendas rendem mais.',
        exige: [
            [
                1,
                1
            ]
        ],
        academia: 1,
        maximo: 10,
        faixa: 'base',
        peso: [
            1.2,
            .6,
            1,
            1
        ],
        efeito: 'recurso1',
        porNivel: .02
    },
    {
        id: 'silvicultura',
        nome: 'Silvicultura',
        arvore: 0,
        lugar: [
            1,
            1
        ],
        arte: 'pesquisa_17',
        texto: 'Corte planejado e replantio: as serrarias rendem mais.',
        exige: [
            [
                1,
                1
            ]
        ],
        academia: 1,
        maximo: 10,
        faixa: 'base',
        peso: [
            .6,
            1.2,
            1,
            1
        ],
        efeito: 'recurso0',
        porNivel: .02
    },
    {
        id: 'cantaria',
        nome: 'Cantaria',
        arvore: 0,
        lugar: [
            1,
            2
        ],
        arte: 'pesquisa_18',
        texto: 'Cunhas e guinchos: as pedreiras rendem mais.',
        exige: [
            [
                17,
                3
            ]
        ],
        academia: 6,
        castelo: 7,
        maximo: 10,
        faixa: 'media',
        peso: [
            1,
            1,
            .6,
            1
        ],
        efeito: 'recurso2',
        porNivel: .025
    },
    {
        id: 'metalurgia',
        nome: 'Metalurgia',
        arvore: 0,
        lugar: [
            1,
            3
        ],
        arte: 'pesquisa_19',
        texto: 'Fornos altos e foles: as minas rendem mais.',
        exige: [
            [
                18,
                3
            ]
        ],
        academia: 9,
        castelo: 10,
        maximo: 10,
        faixa: 'media',
        peso: [
            1,
            1,
            1.4,
            .5
        ],
        efeito: 'recurso3',
        porNivel: .025
    },
    {
        id: 'producao_avancada',
        nome: 'Produção avançada',
        arvore: 0,
        lugar: [
            1,
            4
        ],
        arte: 'pesquisa_20',
        texto: 'Oficinas, guildas e medidas do reino: tudo rende mais.',
        exige: [
            [
                16,
                6
            ],
            [
                17,
                6
            ],
            [
                19,
                4
            ]
        ],
        academia: 16,
        castelo: 17,
        maximo: 10,
        faixa: 'alta',
        efeito: 'producao',
        porNivel: .01
    },
    {
        id: 'celeiros',
        nome: 'Celeiros e silos',
        arvore: 0,
        lugar: [
            2,
            3
        ],
        arte: 'pesquisa_21',
        texto: 'A produção espera mais tempo por quem demora a voltar.',
        exige: [
            [
                8,
                3
            ],
            [
                16,
                3
            ]
        ],
        academia: 7,
        castelo: 8,
        maximo: 10,
        faixa: 'media',
        peso: [
            1.3,
            .8,
            1.2,
            .6
        ],
        efeito: 'acumulo',
        porNivel: .05
    },
    {
        id: 'colheita',
        nome: 'Colheita organizada',
        arvore: 0,
        lugar: [
            0,
            2
        ],
        arte: 'pesquisa_22',
        texto: 'Turnos e ferramentas: a tropa enche a carga mais cedo.',
        exige: [
            [
                16,
                3
            ]
        ],
        academia: 5,
        castelo: 6,
        maximo: 10,
        faixa: 'media',
        efeito: 'coleta',
        porNivel: .03
    },
    {
        id: 'engenharia_civil',
        nome: 'Engenharia civil',
        arvore: 1,
        lugar: [
            1,
            2
        ],
        arte: 'pesquisa_23',
        texto: 'Projetos melhores gastam menos material.',
        exige: [
            [
                3,
                5
            ]
        ],
        academia: 10,
        castelo: 11,
        maximo: 10,
        faixa: 'media',
        peso: [
            1.4,
            1,
            1.4,
            1
        ],
        efeito: 'custoObra',
        porNivel: .01
    },
    {
        id: 'enfermarias',
        nome: 'Enfermarias',
        arvore: 1,
        lugar: [
            2,
            2
        ],
        arte: 'pesquisa_24',
        texto: 'Mais leitos em cada hospital.',
        exige: [
            [
                5,
                2
            ]
        ],
        academia: 7,
        castelo: 8,
        maximo: 10,
        faixa: 'media',
        peso: [
            1.2,
            1.2,
            1,
            .6
        ],
        efeito: 'leitos',
        porNivel: .02
    },
    {
        id: 'administracao',
        nome: 'Administração do reino',
        arvore: 1,
        lugar: [
            1,
            3
        ],
        arte: 'pesquisa_25',
        texto: 'Cobradores e contas em ordem: os fortes pagam mais tributo.',
        exige: [
            [
                23,
                3
            ],
            [
                26,
                3
            ]
        ],
        academia: 14,
        castelo: 15,
        maximo: 10,
        faixa: 'alta',
        efeito: 'tributos',
        porNivel: .05
    },
    {
        id: 'arquivos',
        nome: 'Arquivos reais',
        arvore: 1,
        lugar: [
            0,
            2
        ],
        arte: 'pesquisa_26',
        texto: 'Nada se estuda duas vezes: as pesquisas custam menos.',
        exige: [
            [
                6,
                3
            ]
        ],
        academia: 8,
        castelo: 9,
        maximo: 10,
        faixa: 'media',
        peso: [
            1.3,
            1.3,
            .6,
            .6
        ],
        efeito: 'custoPesquisa',
        porNivel: .015
    },
    {
        id: 'boticarios',
        nome: 'Boticários',
        arvore: 1,
        lugar: [
            2,
            3
        ],
        arte: 'pesquisa_27',
        texto: 'Ervas e unguentos: curar custa menos.',
        exige: [
            [
                24,
                3
            ]
        ],
        academia: 9,
        castelo: 10,
        maximo: 10,
        faixa: 'media',
        peso: [
            .7,
            1.6,
            .6,
            .4
        ],
        efeito: 'custoCura',
        porNivel: .03
    },
    {
        id: 'laminas',
        nome: 'Lâminas temperadas',
        arvore: 2,
        lugar: [
            0,
            2
        ],
        arte: 'pesquisa_28',
        texto: 'Aço melhor na mão da infantaria.',
        exige: [
            [
                2,
                2
            ]
        ],
        academia: 3,
        castelo: 4,
        maximo: 10,
        faixa: 'base',
        peso: [
            1,
            1,
            .6,
            2
        ],
        efeito: 'ataque0',
        porNivel: .012
    },
    {
        id: 'escudos',
        nome: 'Escudos reforçados',
        arvore: 2,
        lugar: [
            0,
            3
        ],
        arte: 'pesquisa_29',
        texto: 'A linha de frente aguenta mais.',
        exige: [
            [
                28,
                3
            ]
        ],
        academia: 7,
        castelo: 8,
        maximo: 10,
        faixa: 'media',
        peso: [
            1.2,
            1,
            .6,
            1.4
        ],
        efeito: 'resistencia0',
        porNivel: .01
    },
    {
        id: 'arcos',
        nome: 'Arcos longos',
        arvore: 2,
        lugar: [
            1,
            2
        ],
        arte: 'pesquisa_30',
        texto: 'Teixo e corda nova: flechas que atravessam mais.',
        exige: [
            [
                2,
                3
            ]
        ],
        academia: 5,
        castelo: 6,
        maximo: 10,
        faixa: 'base',
        peso: [
            1.6,
            1,
            .4,
            1
        ],
        efeito: 'ataque1',
        porNivel: .012
    },
    {
        id: 'giboes',
        nome: 'Gibões acolchoados',
        arvore: 2,
        lugar: [
            1,
            3
        ],
        arte: 'pesquisa_31',
        texto: 'Couro e linho em camadas para os arqueiros.',
        exige: [
            [
                30,
                3
            ]
        ],
        academia: 9,
        castelo: 10,
        maximo: 10,
        faixa: 'media',
        peso: [
            1,
            1.4,
            .4,
            1
        ],
        efeito: 'resistencia1',
        porNivel: .01
    },
    {
        id: 'lancas',
        nome: 'Lanças de choque',
        arvore: 2,
        lugar: [
            2,
            2
        ],
        arte: 'pesquisa_32',
        texto: 'A carga da cavalaria derruba mais.',
        exige: [
            [
                2,
                4
            ]
        ],
        academia: 7,
        castelo: 8,
        maximo: 10,
        faixa: 'media',
        peso: [
            1.4,
            1,
            .4,
            1.4
        ],
        efeito: 'ataque2',
        porNivel: .012
    },
    {
        id: 'bardas',
        nome: 'Bardas de ferro',
        arvore: 2,
        lugar: [
            2,
            3
        ],
        arte: 'pesquisa_33',
        texto: 'Armadura para os cavalos.',
        exige: [
            [
                32,
                3
            ]
        ],
        academia: 11,
        castelo: 12,
        maximo: 10,
        faixa: 'media',
        peso: [
            .8,
            1,
            .4,
            2
        ],
        efeito: 'resistencia2',
        porNivel: .01
    },
    {
        id: 'engenharia_cerco',
        nome: 'Engenharia de cerco',
        arvore: 2,
        lugar: [
            1,
            4
        ],
        arte: 'pesquisa_34',
        texto: 'Contrapesos e virotes: as máquinas batem mais forte.',
        exige: [
            [
                4,
                4
            ],
            [
                28,
                4
            ]
        ],
        academia: 14,
        castelo: 15,
        maximo: 10,
        faixa: 'alta',
        peso: [
            1.3,
            .7,
            1.3,
            1.6
        ],
        efeito: 'ataque3',
        porNivel: .02
    },
    {
        id: 'intendencia',
        nome: 'Intendência militar',
        arvore: 2,
        lugar: [
            2,
            1
        ],
        arte: 'pesquisa_35',
        texto: 'Compras em conjunto: cada recruta custa menos.',
        exige: [
            [
                4,
                2
            ]
        ],
        academia: 6,
        castelo: 7,
        maximo: 10,
        faixa: 'media',
        peso: [
            1,
            1.4,
            .6,
            1
        ],
        efeito: 'custoTreino',
        porNivel: .015
    },
    {
        id: 'muralhas',
        nome: 'Muralhas reforçadas',
        arvore: 3,
        lugar: [
            1,
            0
        ],
        arte: 'pesquisa_36',
        texto: 'Alvenaria dupla: a muralha aguenta mais e protege mais.',
        exige: [
            [
                3,
                2
            ]
        ],
        academia: 5,
        castelo: 6,
        maximo: 10,
        faixa: 'media',
        peso: [
            1,
            .6,
            2.2,
            .8
        ],
        efeito: 'muralha',
        porNivel: .03
    },
    {
        id: 'guarnicao',
        nome: 'Guarnição',
        arvore: 3,
        lugar: [
            1,
            2
        ],
        arte: 'pesquisa_37',
        texto: 'Quem defende a própria cidade luta melhor.',
        exige: [
            [
                36,
                3
            ],
            [
                2,
                5
            ]
        ],
        academia: 10,
        castelo: 11,
        maximo: 10,
        faixa: 'media',
        efeito: 'guarnicao',
        porNivel: .015
    },
    {
        id: 'armadilhas_letais',
        nome: 'Armadilhas letais',
        arvore: 3,
        lugar: [
            2,
            1
        ],
        arte: 'pesquisa_38',
        texto: 'Cada armadilha derruba mais gente.',
        exige: [
            [
                9,
                3
            ]
        ],
        academia: 9,
        castelo: 10,
        maximo: 10,
        faixa: 'media',
        peso: [
            1,
            .4,
            1,
            1.8
        ],
        efeito: 'armadilhas',
        porNivel: .04
    },
    {
        id: 'pedreiros',
        nome: 'Mestres pedreiros',
        arvore: 3,
        lugar: [
            1,
            1
        ],
        arte: 'pesquisa_39',
        texto: 'Reparar a muralha gasta menos material.',
        exige: [
            [
                36,
                2
            ]
        ],
        academia: 6,
        castelo: 7,
        maximo: 10,
        faixa: 'base',
        peso: [
            1,
            .6,
            2,
            .6
        ],
        efeito: 'reparo',
        porNivel: .04
    },
    {
        id: 'vigias',
        nome: 'Vigias',
        arvore: 3,
        lugar: [
            0,
            1
        ],
        arte: 'pesquisa_40',
        texto: 'A torre distingue os atacantes como se fosse mais alta.',
        exige: [
            [
                36,
                1
            ]
        ],
        academia: 6,
        castelo: 7,
        maximo: 5,
        passo: 3,
        faixa: 'media',
        efeito: 'vigia',
        porNivel: 1
    },
    {
        id: 'contraespionagem',
        nome: 'Contraespionagem',
        arvore: 3,
        lugar: [
            0,
            2
        ],
        arte: 'pesquisa_41',
        texto: 'Espiões inimigos voltam sabendo menos.',
        exige: [
            [
                40,
                2
            ]
        ],
        academia: 11,
        castelo: 12,
        maximo: 5,
        passo: 3,
        faixa: 'alta',
        efeito: 'contraespionagem',
        porNivel: 1
    },
    {
        id: 'carrocas',
        nome: 'Carroças reforçadas',
        arvore: 4,
        lugar: [
            2,
            1
        ],
        arte: 'pesquisa_42',
        texto: 'Eixos de ferro: cada marcha volta mais cheia.',
        exige: [
            [
                0,
                1
            ]
        ],
        academia: 4,
        castelo: 5,
        maximo: 10,
        faixa: 'base',
        peso: [
            1.6,
            1,
            .4,
            1
        ],
        efeito: 'carga',
        porNivel: .02
    },
    {
        id: 'batedores',
        nome: 'Batedores',
        arvore: 4,
        lugar: [
            0,
            2
        ],
        arte: 'pesquisa_43',
        texto: 'Espiões treinados enxergam como numa torre maior.',
        exige: [
            [
                7,
                2
            ]
        ],
        academia: 7,
        castelo: 8,
        maximo: 5,
        passo: 3,
        faixa: 'media',
        efeito: 'espionagem',
        porNivel: 1
    },
    {
        id: 'estado_maior',
        nome: 'Estado-maior',
        arvore: 4,
        lugar: [
            1,
            2
        ],
        arte: 'pesquisa_44',
        texto: 'Oficiais e ordens claras: cabem mais soldados na marcha.',
        exige: [
            [
                0,
                2
            ],
            [
                7,
                3
            ]
        ],
        academia: 12,
        castelo: 13,
        maximo: 10,
        faixa: 'alta',
        efeito: 'marcha',
        porNivel: .015
    },
    {
        id: 'trilhas',
        nome: 'Trilhas de caça',
        arvore: 4,
        lugar: [
            2,
            2
        ],
        arte: 'pesquisa_45',
        texto: 'Quem conhece o caminho da toca traz mais de volta.',
        exige: [
            [
                42,
                2
            ]
        ],
        academia: 6,
        castelo: 7,
        maximo: 10,
        faixa: 'media',
        efeito: 'despojo',
        porNivel: .03
    },
    {
        id: 'tesouro',
        nome: 'Tesouro imperial',
        arvore: 5,
        lugar: [
            0,
            2
        ],
        arte: 'pesquisa_46',
        texto: 'Especialização econômica: os mercadores cobram menos do reino.',
        exige: [
            [
                20,
                4
            ],
            [
                25,
                3
            ]
        ],
        academia: 22,
        castelo: 22,
        maximo: 10,
        faixa: 'alta',
        efeito: 'taxa',
        porNivel: .005
    },
    {
        id: 'estrategia',
        nome: 'Estratégia avançada',
        arvore: 5,
        lugar: [
            1,
            2
        ],
        arte: 'pesquisa_47',
        texto: 'Ataques conjuntos levam mais tropas.',
        exige: [
            [
                44,
                4
            ],
            [
                2,
                10
            ]
        ],
        academia: 22,
        castelo: 22,
        maximo: 10,
        faixa: 'alta',
        efeito: 'convocacao',
        porNivel: .03
    },
    {
        id: 'caca_imperial',
        nome: 'Caçada imperial',
        arvore: 5,
        lugar: [
            2,
            2
        ],
        arte: 'pesquisa_48',
        texto: 'Especialização contra criaturas e chefes do mapa.',
        exige: [
            [
                45,
                5
            ],
            [
                34,
                3
            ]
        ],
        academia: 20,
        castelo: 20,
        maximo: 10,
        faixa: 'alta',
        efeito: 'criatura',
        porNivel: .015
    }
];
const ESTUDO_FAIXAS = {
    base: {
        custo: [
            400,
            400,
            60,
            10
        ],
        cresce: 1.6,
        segundos: 900,
        cresceTempo: 1.55
    },
    media: {
        custo: [
            4000,
            4000,
            500,
            60
        ],
        cresce: 1.5,
        segundos: 3600,
        cresceTempo: 1.42
    },
    alta: {
        custo: [
            40000,
            40000,
            4000,
            500
        ],
        cresce: 1.4,
        segundos: 14400,
        cresceTempo: 1.32
    }
};
const research = ACADEMIA.map((e)=>e.nome);
const RESEARCH_NEEDS = Object.fromEntries(ACADEMIA.map((e, i)=>[
        i,
        e.exige
    ]).filter(([, x])=>x));
const RESEARCH_BRANCHES = ARVORES.map((a, k)=>[
        a.nome,
        ACADEMIA.map((e, i)=>e.arvore === k ? i : -1).filter((i)=>i >= 0)
    ]);
const ESTUDO_FONTES = Object.fromEntries(Object.keys(ESTUDO_EFEITOS).map((k)=>[
        k,
        ACADEMIA.map((e, i)=>[
                i,
                e.efeito === k ? e.porNivel : 0
            ]).filter(([, v])=>v)
    ]));
const ESTUDO_UNICO = Object.fromEntries(Object.entries(ESTUDO_FONTES).map(([k, [f]])=>[
        k,
        {
            i: f[0],
            v: f[1],
            teto: ESTUDO_EFEITOS[k].teto
        }
    ]));
function estudo(s, k) {
    const f = ESTUDO_UNICO[k], n = (s.tech && s.tech[f.i] || 0) * f.v;
    return n > f.teto ? f.teto : n;
}
const ESTUDO_RECURSO = [
    0,
    1,
    2,
    3
].map((k)=>ESTUDO_UNICO['recurso' + k]);
const estudoReduz = (s, k, c)=>{
    const n = estudo(s, k);
    return n ? c.map((v)=>Math.ceil(v * (1 - n) - 1e-9)) : c;
};
const estudoAbre = (i)=>ACADEMIA.map((e, k)=>(e.exige || []).some(([n])=>n === i) ? k : -1).filter((k)=>k >= 0);
const estudoTexto = (i, n)=>{
    const e = ACADEMIA[i], f = e.efeito && ESTUDO_EFEITOS[e.efeito];
    if (!f) return '';
    const v = n * e.porNivel, x = f.unidade === 'nivel' ? Math.round(v) : Math.round(v * 1000) / 10, num = x.toLocaleString('pt-BR');
    return (f.sinal > 0 ? '+' : '−') + (f.unidade === 'nivel' ? num + (x === 1 ? ' nível ' : ' níveis ') : f.unidade === 'pontos' ? num + (x === 1 ? ' ponto ' : ' pontos ') : num + '% ') + f.texto;
};
function academiaErros() {
    const l = [], diz = (i, t)=>l.push(ACADEMIA[i].id + ': ' + t), ids = new Set(), lugares = new Set(), cidade = (n)=>({
            levels: names.map(()=>n)
        });
    ACADEMIA.forEach((e, i)=>{
        if (ids.has(e.id)) diz(i, 'identificador repetido');
        ids.add(e.id);
        const lugar = e.arvore + ':' + e.lugar;
        if (lugares.has(lugar)) diz(i, 'mesmo lugar na tela');
        lugares.add(lugar);
        if (!ARVORES[e.arvore] || !e.nome || !e.texto || !e.arte) diz(i, 'ficha incompleta');
        if (!(e.academia >= 1 && e.academia <= MAX_LEVEL) || (e.castelo || 1) > MAX_LEVEL) diz(i, 'Academia ou castelo impossível');
        const teto = researchLimit(cidade(MAX_LEVEL), i);
        if (teto !== e.maximo) diz(i, 'o nível máximo (' + e.maximo + ') não é alcançado: ' + teto);
        if (researchLimit(cidade(e.academia - 1), i) > 0) diz(i, 'abre antes da Academia ' + e.academia);
        for (const [k, n] of e.exige || []){
            if (!ACADEMIA[k]) diz(i, 'exige estudo que não existe');
            else if (!(n >= 1 && n <= ACADEMIA[k].maximo)) diz(i, 'exige nível impossível de ' + ACADEMIA[k].id);
        }
        if (e.efeito && !ESTUDO_EFEITOS[e.efeito]) diz(i, 'efeito desconhecido');
        if (i >= 16 && !e.efeito) diz(i, 'sem efeito');
        if (e.efeito && ESTUDO_EFEITOS[e.efeito] && e.maximo * e.porNivel > ESTUDO_EFEITOS[e.efeito].teto + 1e-9) diz(i, 'passa do teto do efeito');
        let antes = null;
        for(let n = 0; n < e.maximo; n++){
            const p = techPlan({
                levels: names.map(()=>MAX_LEVEL),
                tech: ACADEMIA.map((_, k)=>k === i ? n : 0),
                pioneer: true
            }, i);
            if (!p.cost.every((v)=>Number.isSafeInteger(v) && v >= 0) || sum(p.cost) <= 0) diz(i, 'custo inválido no nível ' + (n + 1));
            if (!(Number.isSafeInteger(p.sec) && p.sec > 0 && p.sec <= 60 * 86400)) diz(i, 'tempo inválido no nível ' + (n + 1));
            if (antes && (p.sec < antes.sec || sum(p.cost) <= sum(antes.cost))) diz(i, 'nível ' + (n + 1) + ' não é maior que o anterior');
            antes = p;
        }
    });
    for (const [k, f] of Object.entries(ESTUDO_FONTES))if (f.length !== 1) l.push('efeito ' + k + ' em ' + f.length + ' estudos');
    const s = {
        levels: names.map(()=>MAX_LEVEL),
        tech: ACADEMIA.map(()=>0)
    };
    let mudou = true;
    while(mudou){
        mudou = false;
        ACADEMIA.forEach((e, i)=>{
            if (s.tech[i] < e.maximo && !researchMissing(s, i).length) {
                s.tech[i] = e.maximo;
                mudou = true;
            }
        });
    }
    ACADEMIA.forEach((e, i)=>{
        if (s.tech[i] < e.maximo) diz(i, 'inalcançável ou em ciclo');
    });
    return l;
}
const MAX_LEVEL = 40;
const ECONOMY = Object.freeze({
    revision: 3,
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
const REINO = RULES.reino, size = REINO.lado, mapaDesloca = 128, mapRevision = 4, seed = 619;
const capital = [
    size / 2,
    size / 2
], legacyOffset = [
    capital[0] - 96,
    capital[1] - 64
];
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
const worldZoomMin = .0022 * 768 / size, worldZoomMax = 4.5;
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
    const a = p[0] - capital[0], b = p[1] - capital[1], u = (a - b) * 80, v = (a + b) * 40;
    return u >= imperialBounds.left && u <= imperialBounds.right && v >= imperialBounds.top && v <= imperialBounds.bottom;
}
function inRealm(p) {
    return Array.isArray(p) && p.length === 2 && Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= 0 && p[1] >= 0 && p[0] < size && p[1] < size;
}
const ACAMPA_VIZINHOS = Array.from({
    length: 25
}, (_, i)=>[
        (i / 5 | 0) - 2,
        i % 5 - 2
    ]).filter(([a, b])=>(a || b) && Math.abs(a) + Math.abs(b) < REINO.acampamentos.folga);
const FORTE_VIZINHOS = [
    [
        1,
        0
    ],
    [
        0,
        1
    ],
    [
        -1,
        0
    ],
    [
        0,
        -1
    ],
    [
        1,
        1
    ],
    [
        -1,
        -1
    ]
];
function acampamentoSobra(x, y, h) {
    const c = REINO.acampamentos, perto = (p, n)=>Math.abs(p[0] - x) + Math.abs(p[1] - y) < n;
    if (perto(first, c.folga) || perto(home, c.castelo) || seats.some((q)=>perto(q, c.castelo))) return true;
    for (const [a, b] of ACAMPA_VIZINHOS){
        const v = terrainHash(x + a, y + b);
        if (v % 31 === 4 && v >>> 5 < h >>> 5) return true;
    }
    return FORTE_VIZINHOS.some(([a, b])=>terrainHash(x + a, y + b) % 31 === 5);
}
const forteSobra = (x, y, h)=>FORTE_VIZINHOS.some(([a, b])=>{
        const v = terrainHash(x + a, y + b);
        return v % 31 === 5 && v >>> 5 < h >>> 5;
    });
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
    else if (k < 4 && l > 1 && (h >>> 12) % 1000 < 1000 / REINO.pontosRareiam) k = 30;
    if (k === 4 && acampamentoSobra(x, y, h) || k === 5 && forteSobra(x, y, h)) k = 30;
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
        nivel: 5,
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
    const elegivel = !!r && j.start <= s.t && j.end > s.t && (r.vip !== 'ativo' || vipAtivo(s)), descanso = r?.folego ? Math.max(0, (s.vip?.folego?.[j.q] || 0) - s.t) : 0;
    const passa = elegivel ? j.end - s.t - limite : 0, faltam = passa >= descanso ? Math.max(0, passa) : Math.max(0, Math.ceil((passa + descanso) / 2));
    return {
        elegivel,
        limite,
        descanso,
        faltam: elegivel ? faltam : null
    };
}
function freeGasta(s, j) {
    if (!RULES.gratis.filas[j.kind]?.folego || !s.vip) return;
    s.vip.folego = {
        ...s.vip.folego || {},
        [j.q]: Math.max(s.t, s.vip.folego?.[j.q] || 0) + j.end - s.t
    };
}
const FREE_NOME = {
    build: 'esta obra',
    tech: 'este estudo',
    train: 'este treino',
    heal: 'esta cura'
};
function freeMotivo(s, j) {
    const r = j && RULES.gratis.filas[j.kind], e = freeState(s, j), min = (n)=>{
        const m = Math.floor(n / 60000), g = Math.ceil(n % 60000 / 1000);
        return m ? m + ' min' + (g ? ' ' + g + ' s' : '') : g + ' s';
    };
    if (!r) return 'Esta fila não tem conclusão grátis.';
    if (r.vip === 'ativo' && !vipAtivo(s)) return 'Com o VIP ativo, ' + FREE_NOME[j.kind] + ' termina de graça quando faltarem ' + min(e.limite) + '.';
    if (!e.elegivel) return '';
    const base = r.vip === 'ativo' ? 'benefício do VIP ativo' : vipNivel(s) ? 'seu nível VIP' : 'regra do reino';
    if (e.faltam && e.descanso > 0) return 'Grátis em ' + min(e.faltam) + ': ' + (j.kind === 'heal' ? 'os curandeiros' : 'os instrutores') + ' tomam fôlego depois da última conclusão grátis.';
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
            36,
            50,
            70,
            95,
            125,
            160,
            200
        ],
        valor: (s)=>s.tech.reduce((a, b)=>a + b, 0)
    }
];
function goalState(s, i) {
    const g = GOALS[i], n = s.goals?.[i] || 0, alvo = g.passos[n], valor = g.valor(s), base = Math.round(300 * (n + 1) * (n + 1) * (RULES.abastecimento.premioMeta[n] ?? 1));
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
const PROVINCIA_RAIO = REINO.raioImperial, PROVINCIA_PORTA = REINO.porta, PROVINCIA_ENTORTA = REINO.divisa.torcao;
const PROVINCIA_DIVISAS = [
    [
        -0.92946,
        0.36893
    ],
    [
        -0.92946,
        -0.36893
    ],
    [
        -0.59903,
        -0.80073
    ],
    [
        0.16245,
        -0.98672
    ],
    [
        0.71325,
        -0.70091
    ],
    [
        0.99808,
        -0.06195
    ],
    [
        0.76254,
        0.64694
    ],
    [
        0.22322,
        0.97477
    ],
    [
        -0.59215,
        0.80583
    ]
];
function provinciaRuido(x, y, passo, sal) {
    const a = x / passo, b = y / passo, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, t = u * u * (3 - 2 * u), r = v * v * (3 - 2 * v), h = (m, n)=>hash(m, n, sal) / 4294967295 * 2 - 1;
    return (h(i, j) * (1 - t) + h(i + 1, j) * t) * (1 - r) + (h(i, j + 1) * (1 - t) + h(i + 1, j + 1) * t) * r;
}
function provinciaCrua(x, y) {
    const dx = x - capital[0], dy = y - capital[1], r2 = dx * dx + dy * dy;
    const { larga, fina, capital: reta } = REINO.divisa, k = Math.min(1, r2 / (reta * reta)), e = PROVINCIA_ENTORTA * k;
    const u = dx + e * (provinciaRuido(x, y, larga, 3301) * .72 + provinciaRuido(x, y, fina, 3307) * .28), v = dy + e * (provinciaRuido(x, y, larga, 3313) * .72 + provinciaRuido(x, y, fina, 3319) * .28);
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
        return a * a + b * b < 1 || setor === 0 && r2 > (PROVINCIA_RAIO * .55) ** 2 ? 1 : 0;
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
        159,
        153
    ],
    [
        0,
        2,
        182,
        231
    ],
    [
        0,
        3,
        201,
        149
    ],
    [
        1,
        0,
        130,
        196
    ],
    [
        1,
        1,
        9,
        130
    ],
    [
        1,
        2,
        9,
        207
    ],
    [
        1,
        3,
        68,
        179
    ],
    [
        2,
        0,
        63,
        89
    ],
    [
        2,
        1,
        11,
        18
    ],
    [
        2,
        2,
        118,
        149
    ],
    [
        2,
        3,
        9,
        75
    ],
    [
        3,
        0,
        152,
        63
    ],
    [
        3,
        1,
        79,
        15
    ],
    [
        3,
        2,
        207,
        10
    ],
    [
        3,
        3,
        182,
        131
    ],
    [
        4,
        0,
        264,
        63
    ],
    [
        4,
        1,
        215,
        124
    ],
    [
        4,
        2,
        328,
        20
    ],
    [
        4,
        3,
        244,
        14
    ],
    [
        5,
        0,
        318,
        119
    ],
    [
        5,
        1,
        264,
        179
    ],
    [
        5,
        2,
        362,
        49
    ],
    [
        5,
        3,
        371,
        164
    ],
    [
        6,
        0,
        325,
        244
    ],
    [
        6,
        1,
        374,
        297
    ],
    [
        6,
        2,
        373,
        194
    ],
    [
        6,
        3,
        269,
        207
    ],
    [
        7,
        0,
        278,
        322
    ],
    [
        7,
        1,
        344,
        373
    ],
    [
        7,
        2,
        236,
        260
    ],
    [
        7,
        3,
        247,
        374
    ],
    [
        8,
        0,
        158,
        323
    ],
    [
        8,
        1,
        80,
        374
    ],
    [
        8,
        2,
        210,
        367
    ],
    [
        8,
        3,
        190,
        268
    ],
    [
        9,
        0,
        67,
        295
    ],
    [
        9,
        1,
        12,
        349
    ],
    [
        9,
        2,
        128,
        242
    ],
    [
        9,
        3,
        13,
        289
    ]
];
const PROVINCIA_SEDES = [
    [
        192,
        192
    ],
    [
        130,
        196
    ],
    [
        63,
        89
    ],
    [
        152,
        63
    ],
    [
        264,
        63
    ],
    [
        318,
        119
    ],
    [
        325,
        244
    ],
    [
        278,
        322
    ],
    [
        158,
        323
    ],
    [
        67,
        295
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
        8,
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
        8,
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
        8,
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
        8,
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
const SALAO = addType('Salão de Guerra', 12, 'Organiza ataques conjuntos da aliança.');
const FERRARIA = addType('Ferraria', 6, 'Forja e aprimora equipamentos.');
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
    insumos: {
        16: 0,
        24: 1,
        40: 1
    },
    upkeep: RULES.safra.manutencao,
    hoursStored: RULES.safra.horas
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
function custoHistorico(t, l) {
    const d = TABLES[TABLE_OF[t]], f = FATOR_CUSTO[l] ?? ramp(BALANCE.cost, l), n = (c)=>Math.round(d[c].v[l] * f);
    const livre = l === 1 && (t === 1 || t === 5);
    const pedra = n('p'), troca = Math.floor(pedra * .10 * ramp(BALANCE.insumos, l));
    return {
        cost: livre ? [
            0,
            0,
            0,
            0
        ] : [
            n('w') + 3 * troca,
            n('f') + 6 * troca,
            pedra - troca,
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
const TAXAS_ANTIGAS = [
    series(FARM_RATE, 1, 1.05),
    series(FARM_RATE, 1, 1.05),
    series(IRON_RATE, 1, 1.06),
    series(IRON_RATE.map((v)=>Math.round(v / 2)), 1, 1.06)
];
const SAFRA = RULES.safra;
const RATE_TABLE = TAXAS_ANTIGAS.map(({ v }, k)=>({
        v: v.map((x, n)=>Math.round(x * ramp(SAFRA.producao[k], n))),
        ok: v.map(()=>false)
    }));
const equivalente = (v)=>v.reduce((a, x, k)=>a + x * SAFRA.pesos[k], 0);
function tabelaSafra(t) {
    const linhas = [
        null
    ];
    for(let n = 1; n <= MAX_LEVEL; n++){
        const x = custoHistorico(t, n), k = PRODUCES[t], ant = linhas[n - 1];
        if (k !== undefined) {
            const v = RATE_TABLE[k].v, delta = v[n] - (v[n - 1] || 0);
            const teto = delta * SAFRA.pesos[k] * ramp(SAFRA.retornoHoras, n);
            const f = Math.min(1, teto / Math.max(1, equivalente(x.cost)));
            x.cost = x.cost.map((c, i)=>Math.max(ant?.cost[i] || 0, Math.floor(c * f)));
            if (f < 1) x.confirmed = false;
        } else {
            const alvo = t === 0 ? SAFRA.baseCastelo[n] : 0;
            const fator = ramp(SAFRA.duracao, n);
            const peso = t === 0 || t === 12 ? 1 : t === 8 || t === 4 ? .65 : .35;
            x.sec = Math.max(ant?.sec || 0, alvo || Math.round(x.sec * (1 + peso * (fator - 1))));
            if (fator !== 1) x.timeConfirmed = false;
        }
        linhas.push(x);
    }
    return linhas;
}
const PRECOS_SAFRA = Object.fromEntries(Object.keys(TABLE_OF).map((k)=>[
        k,
        tabelaSafra(+k)
    ]));
function levelCost(t, l) {
    const d = PRECOS_SAFRA[t]?.[l];
    if (!d) return custoHistorico(t, l);
    return {
        ...d,
        cost: d.cost.slice()
    };
}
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
const HOSPITAL_BEDS = SAFRA.leitos;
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
    return Math.floor((m.porCastelo * s.levels[0] + m.porPraca * p + m.porPraca2 * p * p) * (1 + RULES.maestria.marchaPorNivel * (s.tech?.[15] || 0) + estudo(s, 'marcha')));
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
const giroPorCastelo = Array.from({
    length: MAX_LEVEL + 1
}, (_, nivel)=>{
    const a = RULES.abastecimento, obra = levelCost(0, Math.min(MAX_LEVEL, nivel + 1)).cost;
    return a.minimo.map((v, k)=>v + Math.ceil(obra[k] * a.obras[k]));
});
function limiteLocal(s, k) {
    return giroPorCastelo[s.levels[0]][k] + protectedAt(s.levels[4] || 0) * RULES.abastecimento.protecao[k];
}
function espacoLocal(s, k) {
    return Math.max(0, limiteLocal(s, k) - s.r[k] - (s.pending?.[k] || 0));
}
function remessasLivres(s) {
    return RULES.abastecimento.cargaDiaria - (s.remessas?.dia === periodDay(s.t) ? s.remessas.horas : 0);
}
function legadoBonus(s, alvo) {
    const l = s.legado, m = RULES.legado;
    return l && s.t < l.ate && m.projetos[l.i]?.alvo === alvo ? m.desconto : 0;
}
function legadoPlano(s, i) {
    const m = RULES.legado, p = m.projetos[i], obras = s.legado?.obras || [
        0,
        0,
        0
    ], custo = p.custo.slice();
    const falta = custo.map((v, k)=>Math.max(0, v - s.r[k]));
    const espera = Math.max(0, (s.legado?.ate || 0) - s.t);
    return {
        custo,
        falta,
        espera,
        etapa: obras[i],
        disponivel: s.levels[0] >= m.castelo && !espera && !sum(falta)
    };
}
function legadoInveste(s, i) {
    const m = RULES.legado;
    check(Number.isInteger(i) && i >= 0 && i < m.projetos.length, 'INVALID');
    const p = legadoPlano(s, i);
    check(s.levels[0] >= m.castelo, 'REQUIREMENT');
    check(!p.espera, 'QUEUE_BUSY');
    check(!sum(p.falta), 'INSUFFICIENT_RESOURCES');
    const obras = s.legado?.obras.slice() || m.projetos.map(()=>0);
    obras[i] = Math.min(m.etapas, obras[i] + 1);
    book(s, p.custo.map((v)=>-v), 'Legado · ' + m.projetos[i].nome);
    s.legado = {
        versao: 1,
        i,
        ate: s.t + m.dias * 86400000,
        obras
    };
}
function validaLegado(s) {
    const l = s?.legado, m = RULES.legado, r = s?.remessas;
    if (r !== undefined && (!r || !Number.isSafeInteger(r.dia) || r.dia < 0 || r.dia > periodDay(s.t) || !Number.isSafeInteger(r.horas) || r.horas < 1 || r.horas > RULES.abastecimento.cargaDiaria)) return false;
    return l === undefined || !!l && l.versao === 1 && s.levels?.[0] === m.castelo && Number.isInteger(l.i) && l.i >= 0 && l.i < m.projetos.length && Number.isSafeInteger(l.ate) && l.ate >= 0 && l.ate <= s.t + m.dias * 86400000 && Array.isArray(l.obras) && l.obras.length === m.projetos.length && m.projetos.every((_, i)=>Number.isInteger(l.obras[i]) && l.obras[i] >= 0 && l.obras[i] <= m.etapas) && l.obras[l.i] > 0;
}
const CITY_PLAN = {
    "quadro": [
        -1120,
        -1340,
        2240,
        2480
    ],
    "castelo": {
        "u": -13.65,
        "v": -13.95,
        "n": 5,
        "h": 232
    },
    "patio": [
        [
            -10.0,
            -3.75
        ],
        [
            -7.25,
            -3.75
        ],
        [
            -5.7,
            -1.55
        ],
        [
            -6.3,
            -0.35
        ],
        [
            -10.0,
            -0.35
        ]
    ],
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
            -13.15,
            -11.65,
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
            -16.95,
            4.0,
            112
        ],
        [
            -10.3,
            4.0,
            112
        ],
        [
            -10.3,
            0.29,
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
            29
        ],
        [
            29,
            21
        ],
        [
            21,
            22
        ],
        [
            22,
            28
        ],
        [
            28,
            23
        ],
        [
            23,
            24
        ],
        [
            24,
            26
        ],
        [
            26,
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
            29,
            30
        ],
        [
            30,
            31
        ],
        [
            31,
            32
        ],
        [
            32,
            35
        ],
        [
            35,
            33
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
            36,
            38
        ],
        [
            36,
            37
        ],
        [
            38,
            39
        ],
        [
            32,
            40
        ],
        [
            40,
            41
        ],
        [
            40,
            36
        ],
        [
            41,
            42
        ],
        [
            39,
            43
        ],
        [
            43,
            45
        ],
        [
            45,
            44
        ],
        [
            45,
            46
        ],
        [
            44,
            47
        ],
        [
            47,
            54
        ],
        [
            39,
            49
        ],
        [
            49,
            48
        ],
        [
            10,
            50
        ],
        [
            50,
            54
        ],
        [
            54,
            51
        ],
        [
            9,
            52
        ],
        [
            52,
            53
        ],
        [
            42,
            55
        ],
        [
            55,
            56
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
            27,
            -16.95,
            -0.35,
            -17.66,
            -1.35
        ],
        [
            26,
            -12.16,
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
            27,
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
            28,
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
            29,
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
            60,
            -12.6,
            10.2,
            -12.6,
            10.95
        ],
        [
            60,
            -16.1,
            10.2,
            -16.1,
            10.95
        ],
        [
            42,
            -6.25,
            10.25,
            -6.53,
            10.24
        ],
        [
            42,
            -6.25,
            10.16,
            -6.08,
            10.16
        ],
        [
            43,
            -7.7,
            11.7,
            -7.7,
            11.92
        ],
        [
            44,
            -4.9,
            11.7,
            -4.9,
            11.92
        ],
        [
            36,
            -2.7,
            8.5,
            -2.7,
            7.83
        ],
        [
            37,
            0.1,
            8.5,
            0.1,
            7.83
        ],
        [
            37,
            2.9,
            8.5,
            2.9,
            7.83
        ],
        [
            55,
            15.4,
            4.0,
            14.78,
            4.0
        ],
        [
            58,
            15.4,
            -4.5,
            14.78,
            -4.5
        ],
        [
            55,
            15.4,
            4.0,
            16.02,
            4.0
        ],
        [
            58,
            15.4,
            -10.3,
            16.02,
            -10.3
        ],
        [
            55,
            15.4,
            6.8,
            14.78,
            6.8
        ],
        [
            55,
            15.4,
            6.8,
            16.02,
            6.8
        ],
        [
            58,
            15.4,
            -7.3,
            14.78,
            -7.3
        ],
        [
            58,
            15.4,
            -13.1,
            16.02,
            -13.1
        ],
        [
            49,
            7.65,
            10.6,
            7.17,
            10.6
        ],
        [
            49,
            7.65,
            10.6,
            8.12,
            10.6
        ],
        [
            58,
            15.4,
            -10.1,
            14.78,
            -10.1
        ],
        [
            55,
            15.4,
            9.6,
            16.02,
            9.6
        ],
        [
            49,
            7.65,
            13.6,
            7.17,
            13.6
        ],
        [
            49,
            7.65,
            13.6,
            8.12,
            13.6
        ],
        [
            56,
            15.4,
            12.4,
            16.02,
            12.4
        ],
        [
            47,
            6.0,
            15.4,
            6.0,
            16.02
        ],
        [
            48,
            9.3,
            15.4,
            9.3,
            16.02
        ],
        [
            58,
            15.4,
            -12.9,
            14.78,
            -12.9
        ],
        [
            46,
            1.6,
            15.4,
            1.6,
            16.02
        ],
        [
            56,
            15.4,
            14.9,
            14.78,
            14.9
        ],
        [
            46,
            -1.3,
            15.4,
            -1.3,
            16.02
        ],
        [
            56,
            15.4,
            15.2,
            16.02,
            15.2
        ],
        [
            52,
            -6.4,
            15.4,
            -6.4,
            16.02
        ],
        [
            56,
            15.4,
            17.6,
            14.78,
            17.63
        ],
        [
            53,
            -9.3,
            15.4,
            -9.3,
            16.02
        ],
        [
            53,
            -12.2,
            15.4,
            -12.2,
            16.02
        ],
        [
            53,
            -15.1,
            15.4,
            -15.1,
            16.02
        ],
        [
            30,
            -14.9,
            4.0,
            -14.9,
            3.22
        ],
        [
            31,
            -10.3,
            2.05,
            -11.02,
            2.05
        ],
        [
            30,
            -14.9,
            4.0,
            -14.9,
            4.78
        ],
        [
            30,
            -12.2,
            4.0,
            -12.2,
            4.78
        ],
        [
            32,
            -6.2,
            2.95,
            -7.02,
            2.95
        ],
        [
            32,
            -6.2,
            2.95,
            -5.38,
            2.95
        ],
        [
            5,
            1.97,
            -0.45,
            1.84,
            1.12
        ],
        [
            16,
            -1.4,
            -13.75,
            -1.3,
            -15.25
        ]
    ],
    "trono": 0,
    "saida": 12,
    "patamares": {
        "rei": [
            232,
            [
                [
                    -20,
                    -18.5
                ],
                [
                    -9.6,
                    -18.5
                ],
                [
                    -9.6,
                    -11.4
                ],
                [
                    -12.9,
                    -8.1
                ],
                [
                    -20,
                    -8.1
                ]
            ]
        ],
        "oeste": [
            112,
            [
                [
                    -20.5,
                    -5.3
                ],
                [
                    -9.5,
                    -5.3
                ],
                [
                    -9.5,
                    7
                ],
                [
                    -11.5,
                    9
                ],
                [
                    -20.5,
                    9
                ]
            ]
        ],
        "praca": [
            112,
            [
                [
                    -6.7,
                    -18.5
                ],
                [
                    4.5,
                    -18.5
                ],
                [
                    4.5,
                    2.5
                ],
                [
                    2.5,
                    4.5
                ],
                [
                    -9.5,
                    4.5
                ],
                [
                    -9.5,
                    -6.0
                ],
                [
                    -6.7,
                    -8.8
                ]
            ]
        ],
        "encosta": [
            72,
            [
                [
                    -18.5,
                    9
                ],
                [
                    -9.3,
                    9
                ],
                [
                    -9.3,
                    14.5
                ],
                [
                    -17,
                    14.5
                ],
                [
                    -18.5,
                    13
                ]
            ]
        ],
        "leste": [
            72,
            [
                [
                    4.5,
                    -18.5
                ],
                [
                    12,
                    -18.5
                ],
                [
                    12,
                    -9.4
                ],
                [
                    10.2,
                    -7.6
                ],
                [
                    4.5,
                    -7.6
                ]
            ]
        ],
        "sul": [
            48,
            [
                [
                    -9.3,
                    4.5
                ],
                [
                    4.5,
                    4.5
                ],
                [
                    4.5,
                    12.5
                ],
                [
                    2.5,
                    14.5
                ],
                [
                    -9.3,
                    14.5
                ]
            ]
        ]
    },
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
            1,
            "principal",
            "militar"
        ],
        [
            2.5,
            -10.2,
            2.9,
            112,
            1,
            "principal",
            "administrativo"
        ],
        [
            -15.2,
            -2.8,
            2.9,
            112,
            1,
            "principal",
            "militar"
        ],
        [
            2.5,
            -5.2,
            2.9,
            112,
            1,
            "principal",
            "administrativo"
        ],
        [
            -1.2,
            2.7,
            2.9,
            112,
            1,
            "principal",
            "administrativo"
        ],
        [
            -18.7,
            2.5,
            2.9,
            112,
            1,
            "principal",
            "militar"
        ],
        [
            -4.9,
            -16.6,
            2.9,
            112,
            1,
            "principal",
            "administrativo"
        ],
        [
            -18.7,
            6.7,
            2.9,
            112,
            1,
            "principal",
            "militar"
        ],
        [
            6.6,
            -10.1,
            2.9,
            72,
            2,
            "principal",
            "administrativo"
        ],
        [
            10.3,
            -10.9,
            2.9,
            72,
            2,
            "principal",
            "administrativo"
        ],
        [
            -12.6,
            12.4,
            2.9,
            72,
            2,
            "principal",
            "militar"
        ],
        [
            -16.1,
            12.4,
            2.9,
            72,
            2,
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
            2,
            "produtivo",
            "economico"
        ],
        [
            -7.7,
            13.1,
            2.35,
            48,
            2,
            "produtivo",
            "economico"
        ],
        [
            -4.9,
            13.1,
            2.35,
            48,
            2,
            "produtivo",
            "economico"
        ],
        [
            -2.7,
            6.65,
            2.35,
            48,
            2,
            "produtivo",
            "economico"
        ],
        [
            0.1,
            6.65,
            2.35,
            48,
            2,
            "produtivo",
            "economico"
        ],
        [
            2.9,
            6.65,
            2.35,
            48,
            2,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            4.0,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            -4.5,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            4.0,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            -10.3,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            6.8,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            6.8,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            -7.3,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            -13.1,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            6.0,
            10.6,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            9.3,
            10.6,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            -10.1,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            9.6,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            6.0,
            13.6,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            9.3,
            13.6,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            12.4,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            6.0,
            17.2,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            9.3,
            17.2,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            -12.9,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            1.6,
            17.2,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            14.9,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            -1.3,
            17.2,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            17.2,
            15.2,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            -6.4,
            17.2,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            13.6,
            17.7,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            -9.3,
            17.2,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            -12.2,
            17.2,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            -15.1,
            17.2,
            2.35,
            0,
            3,
            "produtivo",
            "economico"
        ],
        [
            -14.9,
            2.05,
            2.35,
            112,
            1,
            "produtivo",
            "economico"
        ],
        [
            -12.2,
            2.05,
            2.35,
            112,
            1,
            "produtivo",
            "economico"
        ],
        [
            -14.9,
            5.95,
            2.35,
            112,
            1,
            "produtivo",
            "economico"
        ],
        [
            -12.2,
            5.95,
            2.35,
            112,
            1,
            "produtivo",
            "economico"
        ],
        [
            -8.2,
            2.95,
            2.35,
            112,
            1,
            "produtivo",
            "economico"
        ],
        [
            -4.2,
            2.95,
            2.35,
            112,
            1,
            "produtivo",
            "economico"
        ],
        [
            1.75,
            2.3,
            2.35,
            112,
            1,
            "produtivo",
            "economico"
        ],
        [
            -1.2,
            -16.7,
            2.9,
            112,
            1,
            "principal",
            "administrativo"
        ]
    ],
    "decor": [
        [
            "Jardim da Rainha",
            -18.9,
            -10.2,
            1.7,
            3.4,
            232,
            1
        ],
        [
            "Jardim do Rei",
            -10.75,
            -17.0,
            1.7,
            2.6,
            232,
            2
        ],
        [
            "Fonte Real",
            -1.6,
            -9.9,
            5.2,
            5.6,
            112,
            3
        ],
        [
            "Pra\u00e7a do Rei Fundador",
            -1.9,
            -3.9,
            4.3,
            4.3,
            112,
            5
        ],
        [
            "Grande Carvalho",
            1.1,
            11.2,
            4.4,
            4.3,
            48,
            7
        ],
        [
            "Memorial dos Guerreiros",
            8.3,
            -15.9,
            5.4,
            3.6,
            72,
            8
        ],
        [
            "Largo do Cavaleiro",
            15.4,
            -0.25,
            5.2,
            5.2,
            0,
            9
        ],
        [
            "Jardim do Espelho",
            17.2,
            -6.1,
            2.7,
            5.2,
            0,
            10
        ],
        [
            "Colunata dos Her\u00f3is",
            13.6,
            10.85,
            2.7,
            5.0,
            0,
            11
        ],
        [
            "Jardim de Pedra",
            -3.9,
            17.5,
            2.3,
            2.0,
            0,
            12
        ],
        [
            "Recanto do Outono",
            17.2,
            18.1,
            2.8,
            2.4,
            0,
            13
        ]
    ]
};
const cellX = 32, cellY = 20, CITY_LAYOUT_REVISION = 13, FIXED_LOT = 0;
const CITY_LOTS = CITY_PLAN.lotes.map(([u, v, n, h, regiao, uso, bairro], k)=>({
        id: k + 1,
        u,
        v,
        n,
        h,
        regiao,
        nivel: RULES.territorio.regioes[regiao - 1].castelo,
        uso,
        bairro
    }));
const CITY_DECOR = CITY_PLAN.decor.map(([nome, u, v, du, dv, h, id])=>({
        id,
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
const REGIOES = RULES.territorio.regioes.map((r, k)=>({
        id: k + 1,
        ...r
    }));
const regiaoAberta = (id, nivel)=>nivel >= REGIOES[id - 1].castelo;
const regioesAbertas = (nivel)=>REGIOES.filter((r)=>nivel >= r.castelo).length;
const regiaoDoNivel = (nivel)=>REGIOES.find((r)=>r.id > 1 && r.castelo === nivel) || null;
const regiaoDaAltura = (h)=>h >= 112 ? 1 : h > 0 ? 2 : 3;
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
        cabe: livres > reserva.length
    };
}
const lotesLivres = (s, uso)=>CITY_LOTS.filter((l)=>l.uso === uso && s.levels[0] >= l.nivel && lotOwner(s, l.id) < 0).length;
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
    if (s.levels[0] < l.nivel) return false;
    return parcelActive(s, i) && !(s.layout?.[i] < 0) || lotRoom(s, i).cabe;
}
const placeFit = parcelFit;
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
    futuro: .55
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
    let nota = passo[k] * URBANISMO.caminho + l.regiao * .12;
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
function suggestParcel(s, i, alvo = null, arruma = false) {
    if (i === 0 || i === 12) return FIXED_LOT;
    let melhor = null, nota = Infinity;
    const uso = lotUse(i), grupo = uso === 'produtivo' && !alvo;
    for (const l of CITY_LOTS){
        if (l.uso !== uso || s.levels[0] < l.nivel || !arruma && !parcelFit(s, i, l.id) || lotOwner(s, l.id) >= 0 && lotOwner(s, l.id) !== i) continue;
        const n = grupo ? clusterScore(s, i, l) + l.id * 1e-6 : lotTaste(i, l) + (alvo ? Math.hypot(l.u - alvo[0], l.v - alvo[1]) : l.id * .01) + l.regiao * .01;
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
function abrigaObra(copia, i, alvo = null) {
    const next = copia.layout, uso = lotUse(i), falta = uso === 'produtivo' && copia.levels[0] < REGIOES[REGIOES.length - 1].castelo ? reservedTypes(copia, i).length : 0;
    const donos = slotsOf(typeOf(i)).filter((k)=>k !== i && next[k] > 0).sort((a, b)=>annexesOf(copia, a).length - annexesOf(copia, b).length || a - b);
    const livres = CITY_LOTS.filter((l)=>l.uso === uso && copia.levels[0] >= l.nivel && !next.includes(l.id)).length;
    const lote = livres > (donos.length ? falta : 0) ? suggestParcel(copia, i, alvo, true) : null;
    if (lote !== null) return lote;
    if (donos.length) return -donos[0];
    const fechado = CITY_LOTS.filter((l)=>l.uso === uso && !next.includes(l.id)).sort((a, b)=>a.regiao - b.regiao || a.id - b.id)[0];
    if (!fechado) throw Error('SAVE');
    return fechado.id;
}
function ordemDasObras(s, ativos, longe = (i)=>0) {
    const nivel = (i)=>s.levels[i] || 0, unicas = ativos.filter((i)=>lotUse(i) === 'principal').sort((a, b)=>longe(a) - longe(b) || a - b);
    const ordem = (i)=>slotsOf(typeOf(i)).indexOf(i), repetidas = ativos.filter((i)=>lotUse(i) === 'produtivo').sort((a, b)=>nivel(b) - nivel(a) || ordem(a) - ordem(b) || a - b), vistos = new Set(), primeiras = repetidas.filter((i)=>!vistos.has(typeOf(i)) && vistos.add(typeOf(i)));
    return [
        ...unicas,
        ...primeiras,
        ...repetidas.filter((i)=>!primeiras.includes(i))
    ];
}
function arrangeCity(s, alvos) {
    const next = Array(names.length).fill(null), copia = {
        ...s,
        layout: next
    }, ativos = names.map((_, i)=>i).filter((i)=>i && i !== 12 && parcelActive(s, i));
    for (const i of [
        0,
        12
    ])if (parcelActive(s, i)) next[i] = FIXED_LOT;
    for (const i of ordemDasObras(s, ativos, (i)=>{
        const a = alvos?.get(i);
        return a ? Math.hypot(a[0], a[1]) : 0;
    }))next[i] = abrigaObra(copia, i, alvos?.get(i) ?? null);
    return next;
}
function recolheObras(s) {
    const antigo = s.layout, next = antigo.slice(), copia = {
        ...s,
        layout: next
    }, usados = new Set();
    for(let i = 0; i < antigo.length; i++){
        const p = antigo[i];
        if (!parcelActive(s, i)) {
            if (p !== null) throw Error('SAVE');
            continue;
        }
        if (i === 0 || i === 12) {
            if (p !== FIXED_LOT) throw Error('SAVE');
            continue;
        }
        if (Number.isInteger(p) && p < 0) {
            if (!(antigo[-p] > 0) || typeOf(-p) !== typeOf(i)) throw Error('SAVE');
            continue;
        }
        if (!Number.isInteger(p) || p < 1 || p > 48 || cityLot(p).uso !== lotUse(i) || usados.has(p)) throw Error('SAVE');
        usados.add(p);
    }
    const fora = names.map((_, i)=>i).filter((i)=>next[i] > 0 && !lotUnlocked(next[i], s.levels[0])), l0 = new Map(fora.map((i)=>[
            i,
            cityLot(next[i])
        ]));
    const soltos = new Set(fora);
    for (const i of fora)for (const k of annexesOf(s, i))soltos.add(k);
    for (const i of soltos)next[i] = null;
    for (const i of ordemDasObras(s, [
        ...soltos
    ]))next[i] = abrigaObra(copia, i, l0.has(i) && lotUse(i) === 'principal' ? [
        l0.get(i).u,
        l0.get(i).v
    ] : null);
    return next;
}
function abreRegioes(s) {
    if (!s.layout) return 0;
    let n = 0;
    for (const i of ordemDasObras(s, names.map((_, k)=>k).filter((k)=>s.layout[k] < 0))){
        if (!lotRoom(s, i).cabe) continue;
        const lote = suggestParcel(s, i);
        if (lote === null) continue;
        s.layout[i] = lote;
        n++;
    }
    return n;
}
function migrateCityLayout(s) {
    if (s.layout === undefined || s.cityLayoutRevision === CITY_LAYOUT_REVISION) return false;
    const rev = s.cityLayoutRevision ?? 0, antigo = s.layout;
    if (!Number.isInteger(rev) || rev < 0 || rev >= CITY_LAYOUT_REVISION || !Array.isArray(antigo) || antigo.length !== names.length) throw Error('SAVE');
    if (rev === 12) {
        s.layout = recolheObras(s);
        s.cityLayoutRevision = CITY_LAYOUT_REVISION;
        if (!validLayout(s)) throw Error('SAVE');
        return true;
    }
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
    const rende = 1 + estudo(b, 'tributos');
    for (let d of b.estates.lands)fortYield(d).forEach((v, k)=>total[k] += Math.min(Math.max(0, t - d.since), legacy ? Infinity : ECONOMY.fortHours * 3600000) * Math.floor(v * rende));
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
                retiradaEstoque(b, 'arrecadacao', due);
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
                premiarAteLimite(b, 'speed30', 1);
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
            if (b.economyRevision === 2) b.economyRevision = 3;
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
        else {
            if (w.mapRevision === 2) ampliarReino(w);
            if (w.mapRevision === 3) reduzirReino(w);
        }
        fortesSepara(w);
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
        for (const b of w.bots)if (b.human && b.story) fichaPessoal(b);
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
    if (s.perfil === undefined && s.story) {
        s.perfil = perfilNew();
        delete s.perfil.marcos;
    }
    if (s.perfil && !s.perfil.marcos && Array.isArray(s.levels) && Array.isArray(s.tech) && s.region) perfilMarcos(s);
    vipMigrar(s);
    if (s.vip === undefined && s.story) vipIniciar(s);
    if (s.carteira === undefined && s.perfil && s.region && Array.isArray(s.tech)) carteiraIniciar(s);
    if (s.vip && !s.vip.pacote && s.story && (s.story.tutorial !== 'ativo' || s.story.premio)) vipConceder(s);
}
function fortesSepara(w) {
    const todos = governors(w).filter((b)=>Array.isArray(b.estates?.lands)), valido = (p)=>Array.isArray(p) && p.length === 2 && inRealm(p);
    if (!todos.some((b)=>b.estates.lands.some((d)=>valido(d?.p) && tile(d.p).k !== 5))) return;
    const ocupado = new Set(todos.flatMap((b)=>b.estates.lands.map((d)=>String(d?.p))));
    for (const b of todos)for (const d of b.estates.lands){
        if (!valido(d?.p) || tile(d.p).k === 5) continue;
        const [x, y] = d.p, h = terrainHash(x, y);
        if (h % 31 !== 5 || capitalDistrict(d.p)) continue;
        const nivel = 1 + h % 5;
        let melhor = null;
        for(let r = 1; r <= 60 && !melhor; r++){
            const l = [];
            for(let a = x - r; a <= x + r; a++)for(let c = y - r; c <= y + r; c++){
                if (Math.max(Math.abs(a - x), Math.abs(c - y)) !== r) continue;
                const t = tile([
                    a,
                    c
                ]);
                if (t.k === 5 && t.l === nivel && !ocupado.has(a + ',' + c)) l.push([
                    a,
                    c
                ]);
            }
            l.sort((p, q)=>distance(p, d.p) - distance(q, d.p) || p[0] - q[0] || p[1] - q[1]);
            melhor = l[0] || null;
        }
        if (!melhor) continue;
        ocupado.add(String(melhor));
        if (Array.isArray(b.fav)) b.fav = b.fav.map((p)=>same(p, d.p) ? melhor.slice() : p).filter((p, i, l)=>l.findIndex((q)=>same(q, p)) === i);
        d.p = melhor;
        if (Array.isArray(b.estates.notices)) inform(b, b.t, 'Fortaleza realocada: duas muralhas ocupavam a mesma colina', melhor);
    }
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
function trocaCoordenadas(raiz, lado, ponto, chave = ponto) {
    const nomes = new Set([
        'p',
        'base',
        'partner',
        'host',
        'from'
    ]), listas = new Set([
        'stops',
        'fav'
    ]), par = (v)=>Array.isArray(v) && v.length === 2 && v.every((n)=>Number.isInteger(n) && n >= 0 && n < lado);
    const texto = (v, f)=>{
        if (typeof v !== 'string' || !/^\d+,\d+$/.test(v)) return v;
        const q = f(v.split(',').map(Number));
        return q && String(q);
    };
    const passa = (o)=>{
        if (!o || typeof o !== 'object') return;
        for (const k of Object.keys(o)){
            const v = o[k];
            if (nomes.has(k) && par(v)) o[k] = ponto(v);
            else if (listas.has(k) && Array.isArray(v)) o[k] = v.map((q)=>par(q) ? ponto(q) : q);
            else if (k === 'previous') o[k] = texto(v, ponto);
            else if (k === 'ruins' && Array.isArray(v)) o[k] = v.map((q)=>texto(q, chave)).filter(Boolean);
            else if ((k === 'used' || k === 'veins') && v && typeof v === 'object') o[k] = Object.fromEntries(Object.entries(v).map(([q, n])=>[
                    texto(q, chave),
                    n
                ]).filter(([q])=>q));
            else passa(v);
        }
    };
    passa(raiz);
}
function ampliarReino(w) {
    const par = (v)=>Array.isArray(v) && v.length === 2 && v.every((n)=>Number.isInteger(n) && n >= 0 && n < 512);
    if (!governors(w).every((b)=>b.mapRevision === 2 && par(b.base))) throw Error('SAVE');
    trocaCoordenadas(w, 512, (v)=>[
            v[0] + mapaDesloca,
            v[1] + mapaDesloca
        ]);
    for (const b of governors(w)){
        b.mapRevision = 3;
        b.v++;
    }
}
function reduzirReino(w) {
    const antes = 768, corte = (antes - 384) / 2, todos = governors(w), meio = [
        size / 2,
        size / 2
    ];
    const par = (v)=>Array.isArray(v) && v.length === 2 && v.every((n)=>Number.isInteger(n) && n >= 0 && n < antes);
    if (!todos.every((b)=>b.mapRevision === 3 && par(b.base))) throw Error('SAVE');
    const novo = new Map(), tomado = new Set();
    const dentro = (q)=>q.every((n)=>n >= 0 && n < size);
    const leva = (p)=>{
        const q = [
            p[0] - corte,
            p[1] - corte
        ];
        if (dentro(q)) return q;
        const v = [
            p[0] - antes / 2,
            p[1] - antes / 2
        ], m = Math.max(Math.abs(v[0]), Math.abs(v[1])), raio = size / 2, novoM = raio * .76 + (m - raio) * (raio * .2) / (antes / 2 - raio);
        return v.map((n, k)=>Math.max(2, Math.min(size - 3, Math.round(meio[k] + n * novoM / m))));
    };
    const perto = (q, serve, raio = size)=>{
        if (inRealm(q) && serve(q)) return q;
        for(let r = 1; r < raio; r++){
            const l = [];
            for(let x = q[0] - r; x <= q[0] + r; x++)for(let y = q[1] - r; y <= q[1] + r; y += Math.abs(x - q[0]) === r ? 1 : 2 * r){
                const p = [
                    x,
                    y
                ];
                if (inRealm(p) && serve(p)) l.push(p);
            }
            if (l.length) return l.sort((a, b)=>distance(a, q) - distance(b, q) || a[0] - b[0] || a[1] - b[1])[0];
        }
        return null;
    };
    const fixa = (p, q)=>{
        novo.set(String(p), q);
        tomado.add(String(q));
        return q;
    };
    const acha = (p, serve, raio)=>{
        const q = perto(leva(p), (v)=>!tomado.has(String(v)) && serve(v), raio);
        if (!q) throw Error('SAVE');
        return fixa(p, q);
    };
    const velho = (p)=>{
        const h = terrainHash(p[0] - corte, p[1] - corte);
        return {
            k: h % 31,
            l: 1 + h % 5
        };
    };
    novo.set(String([
        antes / 2,
        antes / 2
    ]), capital.slice());
    const cidade = (q, b)=>landForCity(q) && !todos.some((g)=>g !== b && novo.has(String(g.base)) && cityGap(novo.get(String(g.base)), q) < RULES.teleporte.distanciaMinima);
    for (const fica of [
        true,
        false
    ])for (const b of todos){
        const q = [
            b.base[0] - corte,
            b.base[1] - corte
        ], igual = dentro(q) && cidade(q, b);
        if (igual === fica && !novo.has(String(b.base))) fica ? fixa(b.base, q) : acha(b.base, (v)=>cidade(v, b));
    }
    const terras = todos.flatMap((b)=>b.estates.lands);
    const forte = (q, l)=>{
        const t = tile(q);
        return t.k === 5 && (!l || t.l === l);
    };
    for (const fica of [
        true,
        false
    ])for (const d of terras){
        const q = [
            d.p[0] - corte,
            d.p[1] - corte
        ], igual = dentro(q) && forte(q, 0);
        if (igual === fica && !novo.has(String(d.p))) {
            if (fica) fixa(d.p, q);
            else {
                const l = velho(d.p).l, melhor = perto(leva(d.p), (v)=>!tomado.has(String(v)) && forte(v, l), 70);
                melhor ? fixa(d.p, melhor) : acha(d.p, (v)=>forte(v, 0));
            }
        }
    }
    for (const b of todos)for (const j of b.jobs)if (par(j.p) && !novo.has(String(j.p)) && !j.alvo) {
        const o = velho(j.p), q = [
            j.p[0] - corte,
            j.p[1] - corte
        ];
        if (dentro(q) && tile(q).k === o.k && o.k < 6) fixa(j.p, q);
        else if (o.k < 6) {
            const l = perto(leva(j.p), (v)=>!tomado.has(String(v)) && tile(v).k === o.k && tile(v).l === o.l, 40);
            l ? fixa(j.p, l) : acha(j.p, (v)=>tile(v).k === o.k);
        }
    }
    const chave = (p)=>{
        const q = novo.get(String(p));
        if (q) return q;
        const v = [
            p[0] - corte,
            p[1] - corte
        ];
        return dentro(v) && tile(v).k === velho(p).k ? v : null;
    };
    trocaCoordenadas(w, antes, (p)=>(novo.get(String(p)) || leva(p)).slice(), chave);
    for (const b of todos)b.fav = b.fav.filter((p, i, a)=>a.findIndex((o)=>same(o, p)) === i);
    if (w.cacadas) {
        w.cacadas.vagas = {};
        const postos = [];
        for (const c of w.cacadas.chefes || []){
            const vago = (v)=>cacaTerreno(v) && !cacaPertoDeCidade(w, v, 4) && !postos.some((o)=>distance(o, v) < 8) && (!c.prov || provinciaDe(v) === c.prov);
            c.p = (perto(c.p, vago) || perto(c.p, cacaTerreno) || c.p).slice();
            postos.push(c.p);
            for (const b of todos)for (const j of b.jobs)if (j.alvo?.id === c.id) j.p = c.p.slice();
        }
    }
    retratoReino(w);
    for (const b of todos)for (const j of b.jobs)if (j.alvo && j.kind === 'out' && !cacaEspecie(j.alvo.e).encontro) {
        const l = monstrosPerto(w, j.p, 24, b.t).filter((m)=>!cacaEspecie(m.e).encontro && !cacaBloqueio(b, m) && m.n <= j.alvo.n + 1 && (!m.fim || m.fim > j.end)).sort((x, y)=>Number(y.e === j.alvo.e) - Number(x.e === j.alvo.e) || Math.abs(x.n - j.alvo.n) - Math.abs(y.n - j.alvo.n) || distance(x.p, j.p) - distance(y.p, j.p));
        if (l[0]) {
            j.p = l[0].p.slice();
            j.alvo = {
                id: l[0].id,
                e: l[0].e,
                n: l[0].n
            };
        }
    }
    for (const b of todos){
        for (const j of [
            ...b.jobs,
            ...b.mail
        ])if (j.route && Array.isArray(j.p)) j.route = route(j.p, j.kind ? b.base : j.route.stops?.[0] || b.base);
        for (const j of b.jobs)if (j.kind === 'hold' && j.action === 'gather') w.used[String(j.p)] = j.end;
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
function travel(p, a, base = home, ritmo = 0) {
    return Math.max(1, Math.ceil(sum(route(p, base).weight) / (ritmo || Math.min(...a.map((n, i)=>n ? stats[i][3] : 2)))));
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
    return Math.round(protectedAt(b.levels[4]) * (1 + SAFRA.protecaoPorEstudo * (b.tech?.[8] || 0)));
}
const wallMax = (b)=>Math.floor(100 * b.levels[12] * (1 + estudo(b, 'muralha')));
function hpWall(b) {
    return Math.max(0, wallMax(b) - b.region.breach);
}
function marcaCerco(b, caiu) {
    b.region.golpe = b.t;
    if (caiu) b.region.queda = b.t;
    delete b.region.reparo;
}
const cercoGrau = (b)=>{
    if (b.region.marca !== undefined) return b.region.marca;
    const teto = wallMax(b), d = teto ? b.region.breach / teto : 0, arde = b.region.queda && b.t - b.region.queda < RULES.cerco.fogoMs;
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
function spend(b, d, cause, custo = null) {
    check(d.every((v, i)=>b.r[i] >= v), 'INSUFFICIENT_RESOURCES');
    book(b, d.map((v)=>-v), cause, custo);
}
function repairCost(b) {
    let n = b.region.breach;
    return estudoReduz(b, 'reparo', [
        Math.ceil(n / 2),
        0,
        Math.ceil(n / 3),
        0
    ]);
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
        espelhaCasa(b, allianceOf(w, b.region.clan));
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
            spend(s, repairCost(s), 'Reparo', {
                classe: 'repair'
            });
            r.breach = 0;
            muroPronto(s);
            break;
        case 'give':
            syncStrategy(s);
            check(c >= 0 && s.t >= r.gift && s.strategy.donations < conselhoCfg.doacoes, 'REQUIREMENT');
            check(s.strategy.merit < maxMerit, 'STORE_LIMIT');
            check(i === undefined || [
                0,
                1,
                2
            ].includes(i), 'INVALID');
            spend(s, donationCost(s), 'Contribuição');
            addMerit(s, Math.round(donationMerit(s) * (1 + .1 * allyRank(s))));
            {
                const a = ensureAlliances(w).alliances.list[c], k = i || 0;
                check(a, 'INVALID');
                a.points[k] = Math.min(20, a.points[k] + 1);
                registrarMutirao(w, s, a);
                fundoCasa(w, a, s, donationCost(s), 1);
            }
            s.strategy.donations++;
            r.given = (r.given || 0) + 1;
            syncAlliance(w);
            r.gift = s.t + conselhoCfg.intervalo;
            break;
        case 'help':
            {
                let j = s.jobs.find((m)=>m.id === i);
                check(c >= 0 && j && !j.p && !j.helped && j.end > s.t);
                j.helped = true;
                j.end -= Math.min(ajudaFila(w, s, j) * 1000, Math.ceil((j.end - s.t) * 0.2));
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
    let b = town(w, j.p), ms = voltaDe(j);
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
    let wall = wallBonus(b), bonus = attackSkill(s, j), defense = defenseSkill(b, s.t, true);
    let result = fight(j.a, j.guard, bonus, wall, defense, j.formation || 0, b.strategy.formation, combatKit(s), combatKit(b), b.traps, 1 + estudo(b, 'armadilhas'));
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
    if (!result.win) bump(b, 'defesas', 1);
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
        if (cidadeIA(b) || cidadeIA(s)) j.saqueIA = true;
        comOrigem(j.saqueIA ? 'ia' : '', ()=>spend(b, j.loot, 'Saque por ' + lordOf(s)));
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
    const d = (spy.levels[13] || 1) + estudo(spy, 'espionagem') - (target.levels[13] || 1) - estudo(target, 'contraespionagem');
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
        r.defense = Math.round(defenseSkill(b, undefined, true) * 1000) / 1000;
        r.armadilha = 1 + estudo(b, 'armadilhas');
    }
    return r;
}
function beaconIntel(defender, b, j) {
    const l = Math.min(MAX_LEVEL, (defender.levels[13] || 1) + estudo(defender, 'vigia')), amount = sum(j.a || zero()), result = {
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
        const defense = defender.army.reduce((n, v, i)=>n + v * stats[i][1] * kitPower(combatKit(defender), i, 1), 0) * (1 + defenseSkill(defender, undefined, true)) + hpWall(defender);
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
    if (papelDe(b, i) < 2 || phase < 2 || b.army[0] < 25 || !b.levels[3] || recovering(b)) return false;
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
function defenseSkill(b, at, cidade = false) {
    return modifierSum(b, 'defesa', {
        at,
        cidade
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
    delete b.region.participou;
    delete b.region.ultimaAjuda;
    b.region.clan = -1;
    b.region.joined = b.t + RULES.alianca.trocaMs;
    if (a) {
        a.officers = a.officers.filter((o)=>o !== k);
        chronicle(w, a, rulerName(w, k) + ' ' + text);
        const rest = members(w, a.id);
        if (!rest.length) {
            if (valueWatcher && a.fundo?.some(Boolean)) valueWatcher(w, 'fundo', 'dissolucao', a.fundo.map((x)=>-x), b);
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
function validarRegistro(w, d, atual = null) {
    check(validAllianceName(d.name) && validAllianceTag(d.tag), 'INVALID');
    for (const texto of [
        d.name,
        d.tag
    ]){
        const partes = [
            ...texto.split(/[ '-]/),
            texto.replace(/[ '-]/g, '')
        ].map(nomeSimples);
        check(!partes.some((p)=>NOMES_BARRADOS.has(perfilResumo(p)) || NOMES_RESERVADOS.some((r)=>nomeSimples(r) === p)), 'INVALID');
    }
    const all = Object.values(w.alliances.list);
    check(!all.some((a)=>a !== atual && (a.name.toLocaleLowerCase('pt-BR') === d.name.toLocaleLowerCase('pt-BR') || a.tag === d.tag)), 'NAME_TAKEN');
}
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
        check(Number.isSafeInteger(d.n ?? d.i), 'INVALID');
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
                validarRegistro(w, d);
                const a = newAlliance(w.alliances.next, d.name, d.tag, me, s.t, false);
                if (d.cor !== undefined) identidadeCasa(a, d);
                spend(s, payable(s, c.custo), 'Fundação de aliança');
                w.alliances.next++;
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
                    check(!a.convite && type !== 'join' && !a.requests.includes(me) && a.requests.length < c.maxMembros, 'REQUIREMENT');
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
                check(mine && cargoPode(mine, me, 1) && mine.requests.includes(k), 'REQUIREMENT');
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
                check(mine && cargoPode(mine, me, 0) && b.region.clan !== mine.id && !mine.invites.includes(k) && !full(mine), 'REQUIREMENT');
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
                check(mine && b.region.clan === mine.id && cargoPode(mine, me, 2) && role > allyRole(mine, k), 'REQUIREMENT');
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
                check(mine.officers.includes(k) || mine.officers.length < c.maxOficiais, 'REQUIREMENT');
                mine.officers = mine.officers.filter((o)=>o !== k);
                mine.officers.push(me);
                mine.leader = k;
                chronicle(w, mine, rulerName(w, k) + ' recebeu a liderança');
                break;
            }
        case 'allyOpen':
            {
                check(mine && role === 2, 'REQUIREMENT');
                mine.open = !mine.open;
                mine.convite = false;
                chronicle(w, mine, mine.open ? "Entrada aberta" : "Entrada por pedido");
                break;
            }
        case 'allyDiplomacy':
            {
                const a = target();
                check(mine && cargoPode(mine, me, 3) && a.id !== mine.id && [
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
        ].includes(personalityAt(papelDe(b, i)).nome);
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
        const aceita = b.region.clan < 0 || personalityAt(papelDe(b, i)).nome === 'Mercador' || personalityAt(papelDe(b, i)).nome === 'Guardião';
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
        if (a.fundo && (!Array.isArray(a.fundo) || a.fundo.length !== 4 || !a.fundo.every(nat))) return false;
        if (a.saberes && (!Array.isArray(a.saberes) || a.saberes.length !== 6 || !a.saberes.every((x)=>nat(x) && x <= conselhoCfg.niveis))) return false;
        if (a.estudo && (!nat(a.estudo.i) || a.estudo.i >= 6 || !nat(a.estudo.fim) || !nat(a.estudo.inicio) || a.estudo.ajudas && (!Array.isArray(a.estudo.ajudas) || !a.estudo.ajudas.every(member)))) return false;
        if (a.torres && (!Array.isArray(a.torres) || a.torres.length > 1 + conselhoCfg.niveis || !a.torres.every((o)=>inRealm(o.p) && nat(o.fim) && nat(o.vida) && o.vida > 0 && o.vida <= conselhoCfg.vida && Array.isArray(o.ajudas) && o.ajudas.every(member)))) return false;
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
function mutiraoValido(m, t) {
    return m === undefined || !!m && Number.isSafeInteger(m.semana) && m.semana >= 0 && m.semana <= periodWeek(t) && Number.isSafeInteger(m.cla) && m.cla >= 0;
}
function mutirao(w, s) {
    const cfg = RULES.alianca.mutirao, c = s.region.clan, semana = periodWeek(s.t);
    const assinou = (b)=>b.human && b.region.clan === c && c >= 0 && b.region.mutirao?.semana === semana && b.region.mutirao.cla === c;
    const n = governors(w).filter(assinou).length;
    const espera = Math.max(0, Math.max(s.start, (s.region.joined || 0) - RULES.alianca.trocaMs) + cfg.permanencia - s.t);
    const usado = s.region.mutirao?.semana === semana;
    return {
        n,
        espera,
        participa: assinou(s),
        usado,
        ativo: assinou(s) && n >= cfg.minimo,
        pode: s.human && c >= 0 && !usado && !espera && s.levels[0] >= cfg.castelo,
        fim: ((semana + 1) * 7 - 3) * 86400000
    };
}
function registrarMutirao(w, s, a) {
    if (!s.human) return;
    const m = mutirao(w, s);
    if (!m.pode) return;
    s.region.mutirao = {
        semana: periodWeek(s.t),
        cla: a.id
    };
    chronicle(w, a, rulerName(w, memberIndex(w, s)) + ' contribuiu no mutirão das guildas');
}
function ajudaFila(w, s, j) {
    return helpSeconds(s) + nivelCasa(s.region.conselho, 5, s.t) * conselhoCfg.ajuda + (s.human && [
        'tech',
        'heal'
    ].includes(j.kind) && mutirao(w, s).ativo ? RULES.alianca.mutirao.segundos : 0);
}
const conselhoCfg = RULES.conselho;
const corDaCasa = (a)=>conselhoCfg.cores[a?.cor ?? (a?.id || 0) % conselhoCfg.cores.length];
const acessoCasa = (a)=>a.open ? 1 : a.convite ? 2 : 0;
const cargoPode = (a, k, f)=>allyRole(a, k) === 2 || allyRole(a, k) === 1 && (a.direitos?.[f] ?? f < 6);
function identidadeCasa(a, d) {
    const c = conselhoCfg;
    for (const [campo, lista] of [
        [
            'cor',
            c.cores
        ],
        [
            'idioma',
            c.idiomas
        ],
        [
            'emblema',
            c.emblemas
        ],
        [
            'acesso',
            c.acessos
        ]
    ])check(Number.isSafeInteger(d[campo]) && d[campo] >= 0 && d[campo] < lista.length, 'INVALID');
    check(typeof d.lema === 'string' && !descricaoRecusada(d.lema) && /^[\p{L}\p{M}\p{N} .,!?()'’–-]{0,120}$/u.test(d.lema), 'INVALID');
    Object.assign(a, {
        cor: d.cor,
        idioma: d.idioma,
        emblema: d.emblema,
        lema: d.lema.trim(),
        open: d.acesso === 1,
        convite: d.acesso === 2
    });
    if (a.convite) a.requests = [];
}
const nivelCasa = (a, i, t)=>(a?.saberes?.[i] || 0) + (a?.estudo?.i === i && a.estudo.fim <= t ? 1 : 0);
const torresCasa = (w)=>Object.values(w.alliances?.list || {}).flatMap((a)=>(a.torres || []).map((o)=>({
                a,
                o
            })));
function torreEm(w, p) {
    const l = w.alliances?.list;
    for(const id in l){
        const a = l[id];
        if (a.torres) {
            for (const o of a.torres)if (same(o.p, p)) return {
                a,
                o
            };
        }
    }
}
function planoTorre(w, a, p) {
    const c = conselhoCfg, r = c.raio;
    if (!a || !inRealm(p) || !landForCity(p) || tile(p).k !== 7 || monstroEm(w, p) || town(w, p)) return 'Escolha terreno livre.';
    if (p.some((x)=>x < r || x >= size - r) || cityGap(p, capital) <= r + 5 || governors(w).some((b)=>b.estates.lands.some((l)=>same(l.p, p)))) return 'Casa reservada ou protegida.';
    if (torresCasa(w).some(({ o })=>cityGap(o.p, p) <= 2 * r)) return 'Área ocupada por outra torre.';
    const l = a.torres || [];
    if (l.length >= 1 + nivelCasa(a, 4, w.t)) return 'Pesquise Domínio para expandir.';
    if (l.length ? !l.some((o)=>o.fim <= w.t && cityGap(o.p, p) === 2 * r + 1 && o.p.some((v, i)=>Math.abs(v - p[i]) <= 2 * r)) : !members(w, a.id).some((k)=>cityGap(memberCity(w, k).base, p) <= r)) return l.length ? 'Encoste a área em uma face de uma torre pronta.' : 'Construa perto de um membro.';
    return '';
}
function defesaCasa(s, t = s.t, cidade = true) {
    const a = s.region?.conselho, c = conselhoCfg;
    return a ? (nivelCasa(a, 3, t) * c.taxa + (cidade && a.torres.some((o)=>o.fim <= t && cityGap(o.p, s.base) <= c.raio) ? c.defesa : 0)) / 100 : 0;
}
function espelhaCasa(b, a) {
    if (!a?.saberes && !a?.estudo && !a?.torres) {
        delete b.region.conselho;
        return;
    }
    b.region.conselho = {
        saberes: [
            ...a.saberes || []
        ],
        ...a.estudo ? {
            estudo: {
                i: a.estudo.i,
                inicio: a.estudo.inicio,
                fim: a.estudo.fim
            }
        } : {},
        torres: (a.torres || []).map(({ p, fim })=>({
                p: [
                    ...p
                ],
                fim
            }))
    };
}
function metaCasa(w, a, b, i) {
    const c = conselhoCfg, id = i ? periodWeek(w.t) : periodDay(w.t), g = a.metas?.[i], m = b.region.participou?.[i];
    const meta = g?.id === id ? g : {
        id,
        n: 0,
        alvo: c.meta[i] * Math.min(c.peso, Math.max(1, members(w, a.id).length))
    };
    return {
        meta,
        pessoal: m?.id === id && m.cla === a.id ? m.n : 0,
        recebeu: b.region.resgates?.[i] === id
    };
}
function participaCasa(w, a, b, n) {
    if (b !== w && !b.human) return;
    for (const i of [
        0,
        1
    ]){
        const { meta, pessoal } = metaCasa(w, a, b, i);
        meta.n += n;
        (a.metas ??= {})[i] = meta;
        (b.region.participou ??= {})[i] = {
            id: meta.id,
            cla: a.id,
            n: pessoal + n
        };
    }
    b.region.ultimaAjuda = b.t;
}
function fundoCasa(w, a, b, valor, n) {
    const novo = valor.map((x, k)=>(a.fundo?.[k] || 0) + x);
    check(novo.every(Number.isSafeInteger), 'STORE_LIMIT');
    a.fundo = novo;
    if (valueWatcher) valueWatcher(w, 'fundo', 'doacao', valor, b);
    participaCasa(w, a, b, n);
    chronicle(w, a, rulerName(w, memberIndex(w, b)) + ' doou ' + valor.join(' / '));
}
function pagaCasa(w, a, custo, motivo, evento, b) {
    check(custo.every((x, k)=>(a.fundo?.[k] || 0) >= x), 'INSUFFICIENT_RESOURCES');
    a.fundo = custo.map((x, k)=>a.fundo[k] - x);
    if (valueWatcher) valueWatcher(w, 'fundo', evento, custo.map((x)=>-x), b);
    chronicle(w, a, motivo + ' · −' + custo.join(' / '));
}
function premioCasa(s, n, evento) {
    check(s.strategy.merit + n <= maxMerit, 'STORE_LIMIT');
    addMerit(s, n, evento);
}
function ordemCasa(w, b, d, prova = false) {
    const c = conselhoCfg, r = b.region, a = allianceOf(w, r.clan), k = memberIndex(w, b), t = b.t, i = d.i, dia = periodDay(t);
    check(a && d.cla === a.id, 'REQUIREMENT');
    const pode = (f)=>check(cargoPode(a, k, f), 'FORBIDDEN');
    const conta = ()=>r.ajudas?.dia === dia ? r.ajudas.n : 0;
    const ajuda = ()=>{
        if (conta() < c.maxAjudas) {
            addMerit(b, c.creditoAjuda, 'ajuda');
            r.ajudas = {
                dia,
                n: conta() + 1
            };
        }
        participaCasa(w, a, b, 1);
    };
    switch(d.op){
        case 'cor':
            check(typeof d.usar === 'boolean', 'INVALID');
            r.tinta = d.usar;
            return;
        case 'editar':
            {
                pode(6);
                check(t >= (a.editarEm || 0), 'REQUIREMENT');
                const anterior = a.name + ' [' + a.tag + ']';
                if (d.name !== a.name || d.tag !== a.tag) validarRegistro(w, d, a);
                identidadeCasa(a, d);
                a.name = d.name;
                a.tag = d.tag;
                a.editarEm = t + c.edicaoMs;
                chronicle(w, a, anterior + ' · identidade alterada por ' + rulerName(w, k));
                break;
            }
        case 'direito':
            check(a.leader === k && Number.isInteger(i) && c.funcoes[i] && typeof d.permitir === 'boolean', 'FORBIDDEN');
            (a.direitos ??= {})[i] = d.permitir;
            chronicle(w, a, c.funcoes[i] + (d.permitir ? ' delegada aos oficiais' : ' reservada ao líder'));
            break;
        case 'doar':
            {
                const n = d.n;
                syncStrategy(b);
                check(Number.isSafeInteger(n) && n > 0 && n <= c.lotes && b.strategy.donations + n <= c.doacoes && t >= r.gift, 'REQUIREMENT');
                const preco = donationCost(b).map((x)=>x * n), ganho = n * Math.round(donationMerit(b) * (1 + .1 * allyRank(b)));
                check(b.strategy.merit + ganho <= maxMerit, 'STORE_LIMIT');
                spend(b, preco, 'Tesouro da aliança');
                addMerit(b, ganho);
                fundoCasa(w, a, b, preco, n);
                b.strategy.donations += n;
                r.gift = t + c.intervalo;
                r.given = (r.given || 0) + n;
                registrarMutirao(w, b, a);
                break;
            }
        case 'estudo':
            {
                pode(4);
                check(Number.isInteger(i) && i >= 0 && i < c.estudos.length, 'INVALID');
                const l = nivelCasa(a, i, t), pai = c.pais[i];
                check(c.estudos[i] && l < c.niveis && (!a.estudo || a.estudo.fim <= t) && (pai < 0 || nivelCasa(a, pai, t) > l), 'REQUIREMENT');
                pagaCasa(w, a, c.estudoCusto.map((v)=>v * (l + 1)), c.estudos[i] + ' ' + (l + 1) + ' · ' + rulerName(w, k), 'estudo', b);
                if (a.estudo) (a.saberes ??= c.estudos.map(()=>0))[a.estudo.i] = nivelCasa(a, a.estudo.i, t);
                a.estudo = {
                    i,
                    inicio: t,
                    fim: t + c.estudoMs * (l + 1)
                };
                break;
            }
        case 'apoiar':
            {
                const e = a.estudo;
                check(e && e.inicio === d.inicio && e.fim > t && !(e.ajudas || []).includes(k) && (e.ajudas || []).length < c.apoios, 'REQUIREMENT');
                (e.ajudas ??= []).push(k);
                e.fim = Math.max(t, e.fim - c.estudoAjuda);
                ajuda();
                chronicle(w, a, rulerName(w, k) + ' apoiou ' + c.estudos[e.i]);
                break;
            }
        case 'obra':
            pode(5);
            check(!planoTorre(w, a, d.p), 'REQUIREMENT');
            pagaCasa(w, a, c.torreCusto, 'Torre em ' + d.p + ' · ' + rulerName(w, k), 'torre', b);
            (a.torres ??= []).push({
                p: [
                    ...d.p
                ],
                fim: t + c.torreMs,
                vida: c.vida,
                ajudas: []
            });
            break;
        case 'vigiar':
        case 'reparar':
        case 'erguer':
        case 'cercar':
            {
                check(inRealm(d.p), 'INVALID');
                const alvo = torreEm(w, d.p);
                check(alvo, 'REQUIREMENT');
                const { o, a: dono } = alvo;
                if (d.op === 'cercar') {
                    pode(5);
                    check(dono.id === d.alvo && a.diplomacy[dono.id] === 2 && o.fim <= t && t >= (r.cercoCasa || 0) && cityGap(b.base, o.p) <= c.alcance && sum(b.army) >= c.soldados && Math.max(r.shield, r.peace) <= t, 'REQUIREMENT');
                    spend(b, c.ataque, 'Cerco à torre');
                    r.cercoCasa = t + c.cercoMs;
                    if (o.vigia > t) {
                        delete o.vigia;
                        const aviso = 'Vigília em ' + o.p + ' conteve ' + a.tag;
                        chronicle(w, dono, aviso);
                        chronicle(w, a, aviso);
                        break;
                    }
                    o.vida--;
                    if (!o.vida) dono.torres = dono.torres.filter((x)=>x !== o);
                    const msg = 'Torre ' + o.p + (o.vida ? ' atacada' : ' destruída') + ' por ' + a.tag;
                    chronicle(w, dono, msg);
                    chronicle(w, a, msg);
                } else {
                    check(dono === a, 'FORBIDDEN');
                    if (d.op === 'vigiar') {
                        check(o.fim <= t && t >= (o.vigiaEm || 0), 'REQUIREMENT');
                        spend(b, c.reparo, 'Vigília da torre');
                        o.vigia = t + c.vigiaMs;
                        o.vigiaEm = t + c.intervaloVigia;
                        chronicle(w, a, rulerName(w, k) + ' montou vigília em ' + o.p);
                    } else if (d.op === 'reparar') {
                        pode(5);
                        check(o.vida < c.vida, 'REQUIREMENT');
                        pagaCasa(w, a, c.reparo, 'Reparo em ' + o.p + ' · ' + rulerName(w, k), 'reparo', b);
                        o.vida++;
                    } else {
                        check(o.fim > t && !o.ajudas.includes(k), 'REQUIREMENT');
                        o.fim = Math.max(t, o.fim - c.obraAjuda);
                        o.ajudas.push(k);
                        ajuda();
                        chronicle(w, a, rulerName(w, k) + ' ajudou na torre ' + o.p);
                    }
                }
                break;
            }
        case 'ajudar':
            {
                check(Number.isSafeInteger(i), 'INVALID');
                const outro = memberCity(w, i);
                check(i >= 0 && outro && outro !== b && outro.region.clan === a.id, 'REQUIREMENT');
                const j = outro.jobs.find((j)=>j.id === d.fila);
                check(j && [
                    'build',
                    'train',
                    'heal',
                    'tech'
                ].includes(j.kind) && !j.helped && j.end > t, 'REQUIREMENT');
                const reducao = Math.min(ajudaFila(w, outro, j) * 1000, Math.floor((j.end - t) * .2));
                check(reducao > 0, 'REQUIREMENT');
                j.helped = true;
                j.end -= reducao;
                outro.v++;
                ajuda();
                chronicle(w, a, rulerName(w, k) + ' ajudou ' + rulerName(w, i));
                break;
            }
        case 'meta':
            {
                check(i === 0 || i === 1, 'INVALID');
                const { meta, pessoal, recebeu } = metaCasa(w, a, b, i);
                check(pessoal && !recebeu && meta.n >= meta.alvo, 'REQUIREMENT');
                premioCasa(b, c.premio[i], 'meta-' + i);
                (r.resgates ??= {})[i] = meta.id;
                break;
            }
        case 'chat':
            check(prova && r.diaChat !== dia, 'REQUIREMENT');
            premioCasa(b, c.creditoChat, 'chat');
            r.diaChat = dia;
            break;
        default:
            check(false, 'INVALID');
    }
    syncAlliance(w);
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
        const todos = governors(w);
        for (const i of w.cup.entries)if (todos[i]) bump(todos[i], 'copas', 1);
        if (todos[w.cup.winner]) bump(todos[w.cup.winner], 'coroas', 1);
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
function season(start, lugares = REINO_FUNDADOR) {
    return {
        start,
        entries: [],
        attempts: [],
        lastDispatch: Array(lugares).fill(0),
        events: [],
        totals: Array(lugares).fill(0),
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
        premiarAteLimite(champion, 'speed30', 2);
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
function courtState(lugares = REINO_FUNDADOR) {
    return {
        holders: Array(royalRoles.length).fill(-1),
        influence: Array(lugares).fill(0),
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
function marchSeconds(w, b, p, a, de = b.base, acao = '') {
    return royalTime(b, 'march', Math.ceil((acao === 'scout' ? travel(p, a, de, RULES.rota.batedor) : travel(p, a, de)) * (1 - clanLevel(w, b.region.clan) * .03) / (1 + .03 * logisticsExtra(b.tech[0]))));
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
    const c = s.court, nat = (n)=>Number.isSafeInteger(n) && n >= 0, lugares = bot ? c?.influence?.length : governors(s).length;
    if (!c || !Array.isArray(c.holders) || c.holders.length !== royalRoles.length || !lugaresOk(lugares) || !c.holders.every((n)=>Number.isInteger(n) && n >= -1 && n < lugares) || !Array.isArray(c.influence) || c.influence.length !== lugares || !c.influence.every(nat) || !nat(c.crownedAt) || c.crownedAt > s.t || !Number.isInteger(s.royalRole) || s.royalRole < -1 || s.royalRole >= royalRoles.length) return false;
    const taken = c.holders.filter((n)=>n >= 0);
    if (new Set(taken).size !== taken.length || c.holders[0] < 0 && taken.length) return false;
    if (!bot && !governors(s).every((b, i)=>b.royalRole === c.holders.indexOf(i))) return false;
    if (!bot && c.holders[0] >= 0 && !c.holders.slice(1).every((i)=>i < 0 || courtCandidates(s).includes(i))) return false;
    return true;
}
function validImperial(s, bot = false) {
    const c = s.cup, nat = (n)=>Number.isSafeInteger(n) && n >= 0, lugares = bot ? c?.totals?.length : governors(s).length, id = (n)=>Number.isInteger(n) && n >= 0 && n < lugares;
    if (!lugaresOk(lugares)) return false;
    if (!Array.isArray(c.lastDispatch) || c.lastDispatch.length !== lugares || !c.lastDispatch.every((n)=>nat(n) && n <= s.t) || !Array.isArray(c.events) || c.events.length > 40 || !c.events.every((e)=>e && imperialEventTypes.includes(e.type) && id(e.actor) && (id(e.other) || e.other === -1) && nat(e.t) && e.t >= c.start && e.t <= s.t && (e.post === undefined || e.post === 1 || e.post === 2)) || !Array.isArray(s.imperialHistory) || s.imperialHistory.length > imperialHistoryLimit) return false;
    if (new Set(c.entries).size !== c.entries.length || !c.entries.every(id) || !c.attempts.every((i)=>id(i) && c.entries.includes(i)) || c.entries.some((i)=>cupAttempts(c, i) > capitalAttempts)) return false;
    return new Set(s.imperialHistory.map((h)=>h.start)).size === s.imperialHistory.length && s.imperialHistory.every((h)=>h && nat(h.start) && h.start <= s.t && (id(h.winner) || h.winner === -1) && Array.isArray(h.entries) && new Set(h.entries).size === h.entries.length && h.entries.every(id) && Array.isArray(h.totals) && h.totals.length === lugares && h.totals.every(nat));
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
        id: 'build3600',
        name: 'Aceleração de construção · 1 h',
        category: 'Aceleradores',
        description: 'Reduz em 1 hora o tempo restante de uma construção.',
        kind: 'speed',
        amount: 3600,
        job: 'build',
        rarity: 'rare'
    },
    {
        id: 'research3600',
        name: 'Aceleração de pesquisa · 1 h',
        category: 'Aceleradores',
        description: 'Reduz em 1 hora o tempo restante de uma pesquisa.',
        kind: 'speed',
        amount: 3600,
        job: 'tech',
        rarity: 'rare'
    },
    {
        id: 'train3600',
        name: 'Aceleração de treinamento · 1 h',
        category: 'Aceleradores',
        description: 'Reduz em 1 hora o tempo restante do treinamento de tropas.',
        kind: 'speed',
        amount: 3600,
        job: 'train',
        rarity: 'rare'
    },
    {
        id: 'heal3600',
        name: 'Aceleração de cura · 1 h',
        category: 'Aceleradores',
        description: 'Reduz em 1 hora o tempo restante da cura no hospital.',
        kind: 'speed',
        amount: 3600,
        job: 'heal',
        rarity: 'rare'
    },
    {
        id: 'carga1',
        name: 'Carregamento real · 1 h',
        category: 'Recursos',
        description: 'Entrega o que as suas próprias produções rendem em 1 hora, nos quatro recursos.',
        kind: 'carga',
        amount: 1,
        rarity: 'uncommon'
    },
    {
        id: 'carga4',
        name: 'Carregamento real · 4 h',
        category: 'Recursos',
        description: 'Entrega o que as suas próprias produções rendem em 4 horas, nos quatro recursos.',
        kind: 'carga',
        amount: 4,
        rarity: 'rare'
    },
    {
        id: 'carga12',
        name: 'Carregamento real · 12 h',
        category: 'Recursos',
        description: 'Entrega o que as suas próprias produções rendem em 12 horas, nos quatro recursos.',
        kind: 'carga',
        amount: 12,
        rarity: 'epic'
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
        id: 'bauTesouro',
        name: 'Baú do tesouro real',
        category: 'Baús',
        description: 'Contém um carregamento de 4 horas, uma aceleração de construção e uma de pesquisa de 1 hora cada, e um tônico de 25 de vigor.',
        kind: 'chest',
        contents: {
            carga4: 1,
            build3600: 1,
            research3600: 1,
            vigor25: 1
        },
        rarity: 'epic'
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
    if (itemsById[id]?.kind === 'trofeu') o.push('caçadas · ' + itemsById[id].description.split('.')[0]);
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
    if (LOJA.cesta.itens[id]) o.push('cesta do intendente, toda semana');
    if (LOJA_VALOR[id]) o.push('Loja Real');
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
function posicaoItens(cidades) {
    const mochila = {}, correio = {}, reserva = zero();
    function incluir(conta, id, n) {
        if (n) conta[id] = (conta[id] || 0) + n;
    }
    for (const b of cidades){
        incluir(mochila, 'speed30', b.boost);
        for (const [id, n] of Object.entries(b.inventory || {}))incluir(mochila, id, n);
        for (const m of b.post || [])if (postPendente(m)) {
            for (const [id, n] of Object.entries(m.itens))incluir(correio, id, n);
        }
        b.pending.forEach((v, k)=>{
            const antes = reserva[k];
            reserva[k] = Number.isSafeInteger(antes + v) ? antes + v : String(BigInt(antes) + BigInt(v));
        });
    }
    return {
        mochila,
        correio,
        reserva
    };
}
function registrarAcervo(b, evento, sinal) {
    if (!itemWatcher) return;
    const p = posicaoItens([
        b
    ]);
    for (const conta of [
        'mochila',
        'correio'
    ]){
        for (const [id, n] of Object.entries(p[conta]))itemWatcher(b, conta, evento, id, sinal * Number(n));
    }
    if (p.reserva.some(Boolean)) itemWatcher(b, 'reserva', evento, null, p.reserva.map((v)=>v * sinal));
}
function premiarAteLimite(s, id, n) {
    const recebido = Math.min(n, itemLimit - itemCount(s, id));
    if (recebido > 0) modifyItem(s, id, recebido);
}
function modifyItem(s, id, amount, evento = amount > 0 ? 'entrada' : 'saida') {
    check(Object.hasOwn(itemsById, id) && Number.isSafeInteger(amount), 'INVALID');
    const total = itemCount(s, id) + amount;
    check(total >= 0 && total <= itemLimit, 'ITEM_LIMIT');
    if (id === 'speed30') s.boost = total;
    else if (total) s.inventory[id] = total;
    else delete s.inventory[id];
    if (amount && itemWatcher) itemWatcher(s, 'mochila', evento, id, amount);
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
        const k = d.target, remaining = espacoLocal(s, k);
        max = Math.min(max, Math.floor(remaining / d.amount));
        reason = 'Use parte do estoque de ' + goods[k].toLowerCase() + ' antes de abrir o pacote.';
    }
    if (d.kind === 'carga') {
        const rende = cargaRende(s, d.amount);
        if (!sum(rende)) return no('Construa uma produção primeiro.');
        const horas = remessasLivres(s), porEspaco = Math.min(...rende.map((v, k)=>v ? Math.floor(espacoLocal(s, k) / v) : 1000));
        max = Math.min(max, Math.floor(horas / d.amount), porEspaco);
        if (!max) reason = horas < d.amount ? 'Cota diária de carregamentos insuficiente.' : 'Use parte do estoque de ' + goods[rende.findIndex((v, k)=>v > espacoLocal(s, k))]?.toLowerCase() + ' para receber a carga inteira.';
    }
    if (d.kind === 'speed' || d.kind === 'march') {
        const j = itemJobs(s, d).find((j)=>j.id === i);
        if (!j) return no(d.kind === 'march' ? 'Nenhuma marcha comum em andamento.' : 'Nenhuma fila compatível em andamento.');
        max = Math.min(max, d.kind === 'march' ? marchaLimite(s, j) : Math.ceil((j.end - s.t) / (d.amount * 1000)));
    }
    if (d.kind === 'material') return no('Materiais são usados na Ferraria.');
    if (d.kind === 'trofeu') return no('Troféus são trocados no Pavilhão de caça.');
    if (d.kind === 'vigor') {
        max = Math.min(max, Math.ceil(vigorCabe(s) / d.amount));
        if (vigorTotal(s) >= VIGOR.maximo) return no('Seu vigor já está cheio.', 'VIGOR_FULL');
        reason = 'O limite de poções de hoje, ' + VIGOR.pocaoPorDia + ' pontos, foi alcançado.';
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
function cargaRende(s, horas) {
    return [
        0,
        1,
        2,
        3
    ].map((k)=>Math.floor(producers(s, k).reduce((n, i)=>n + unitRate(typeOf(i), s.levels[i]), 0) * horas));
}
function applyItem(s, id, n = 1, i, w = s, p, perdaConfirmada) {
    check(typeof id === 'string' && Object.hasOwn(itemsById, id), 'INVALID');
    const item = itemsById[id], k = item.target, amount = item.amount || 0;
    check(Number.isSafeInteger(n) && n > 0 && n <= 1000 && itemCount(s, id) >= n, 'ITEM_EMPTY');
    const available = itemAvailability(s, item, i);
    check(n <= available.max, available.code || 'ITEM_TARGET');
    switch(item.kind){
        case 'vigor':
            {
                const ganho = Math.min(vigorCabe(s), amount * n);
                check(ganho > 0, 'VIGOR_LIMIT');
                check(ganho === amount * n || perdaConfirmada === amount * n - ganho, 'VIGOR_REVIEW');
                vigorSoma(s, ganho, true);
                break;
            }
        case 'resource':
            {
                let d = zero();
                d[k] = amount * n;
                credit(s, d, 'Inventário: ' + item.name);
                break;
            }
        case 'carga':
            s.remessas = {
                dia: periodDay(s.t),
                horas: RULES.abastecimento.cargaDiaria - remessasLivres(s) + n * amount
            };
            credit(s, cargaRende(s, amount).map((v)=>v * n), 'Inventário: ' + item.name);
            break;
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
                const nominal = item.kind === 'march' ? marchaAcelerada(s, j, n).corta : amount * n * 1000;
                const usado = Math.min(remain, nominal);
                if (valueWatcher) valueWatcher(s, 'tempo', id + '-' + j.kind, [
                    n,
                    nominal,
                    usado,
                    nominal - usado
                ]);
                j.end -= usado;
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
            for (const [id, count] of Object.entries(item.contents))modifyItem(s, id, count * n, 'conteudo');
            break;
        default:
            throw Error('INVALID');
    }
    modifyItem(s, id, -n, item.kind === 'chest' ? 'abrir' : [
        'carga',
        'resource'
    ].includes(item.kind) ? 'converter' : 'usar');
}
function missionItemsAhead(s, n) {
    const r = {};
    for(let k = 0; k < n; k++){
        const id = missionItem(s.reward + k);
        r[id] = (r[id] || 0) + 1;
    }
    return r;
}
const missionItem = (n)=>n < missionItems.length && missionItems[n] === 'speed3600' ? 'train900' : missionItems[n % missionItems.length];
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
    const id = missionItem(s.reward - 1);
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
    const nova = s.post[0];
    if (itemWatcher && postPendente(nova)) {
        for (const [id, n] of Object.entries(nova.itens))itemWatcher(s, 'correio', 'postagem', id, n);
    }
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
        texto: 'Conclusão grátis de obra e pesquisa até ' + VIP.niveis[l - 1].gratisSeg / 60 + ' minutos, para sempre. Com o VIP ativo, o mesmo vale para treino e cura, e a produção é ' + Math.round(VIP.niveis[l - 1].producao * 100) + '% maior.'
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
        texto: 'O nível VIP ' + vipNivel(s) + ', os pontos e a conclusão grátis de obra e pesquisa continuam seus. A de treino e cura, a produção extra e os itens do dia voltam quando o VIP for reativado.'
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
    check(postPendente(m), 'REQUIREMENT');
    check(postCabe(s, m), 'ITEM_LIMIT');
    for (const [id, n] of Object.entries(m.itens)){
        if (itemWatcher) itemWatcher(s, 'correio', 'resgate', id, -n);
        modifyItem(s, id, n, 'resgate');
    }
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
    else if (op === 'coletar') postColetar(s, m);
    else if (op === 'apagar') {
        check(!postPendente(m), 'REQUIREMENT');
        s.post = lista.filter((x)=>x !== m);
    } else check(false, 'INVALID');
}
const validVip = (v)=>!!v && v.versao === VIP_VERSAO && Number.isSafeInteger(v.pontos) && v.pontos >= 0 && Number.isSafeInteger(v.ativoAte) && v.ativoAte >= 0 && typeof v.pacote === 'boolean' && (v.folego === undefined || !!v.folego && typeof v.folego === 'object' && !Array.isArray(v.folego) && Object.entries(v.folego).every(([k, n])=>/^(train[0-3]|heal)$/.test(k) && Number.isSafeInteger(n) && n >= 0)) && !!v.concessoes && typeof v.concessoes === 'object' && !Array.isArray(v.concessoes) && Object.values(v.concessoes).every((n)=>Number.isSafeInteger(n)) && Array.isArray(v.hist) && v.hist.every((h)=>h && Number.isSafeInteger(h.t) && Number.isSafeInteger(h.pontos) && typeof h.origem === 'string' && (h.ms === undefined || Number.isSafeInteger(h.ms)));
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
    },
    {
        name: 'Chuva de flechas',
        desc: 'Com pelo menos 40% de arqueiros, eles causam 9% mais dano e recebem 8% mais. A cavalaria de escolta causa 6% menos dano.',
        unit: 1,
        ratio: RULES.combate.arqueiros.minimo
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
    return f === 4 && i === 1 ? 1 + RULES.combate.arqueiros.ataque : f === 4 && i === 2 ? 1 - RULES.combate.arqueiros.cavalaria : f === 1 && i === 2 ? .92 : f === 2 && i === 2 ? 1.1 : f === 2 && i === 0 ? .95 : f === 3 && i === 3 && wall > 0 ? 1.2 : 1;
}
function formationReceived(f, i) {
    return f === 4 && i === 1 ? 1 + RULES.combate.arqueiros.exposicao : f === 1 && i === 0 ? .94 : f === 2 && i === 2 ? 1.05 : f === 3 && i === 3 ? 1.1 : 1;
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
    },
    {
        id: 'march25',
        price: 20,
        limit: 3,
        level: 3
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
    return !!a && validFormation(a.formation) && nat(a.merit) && a.merit <= maxMerit && a.day === periodDay(s.t) && nat(a.donations) && a.donations <= conselhoCfg.doacoes && nat(a.campaignRewards) && a.campaignRewards <= 8 && Array.isArray(a.bought) && a.bought.length <= allianceStore.length && a.bought.every((n, i)=>nat(n) && n <= allianceStore[i].limit) && nat(a.victories) && nat(a.best) && a.best <= MAX_LEVEL;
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
function addMerit(s, n, evento = 'doacao') {
    const ganho = Math.min(maxMerit - s.strategy.merit, n);
    s.strategy.merit += ganho;
    registrarValor(s, 'merito', evento, ganho);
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
    registrarValor(s, 'merito', 'loja-' + d.id, -d.price * n);
}
function challengeMax(s, p) {
    return tile(p).k === 4 && !same(p, first) && s.levels[0] >= 5 ? Math.min(MAX_LEVEL, s.levels[0]) : 0;
}
function challengeValid(s, p, n) {
    return Number.isInteger(n) && (n === 0 || n >= 5 && n <= challengeMax(s, p));
}
function challengeGuard(p, n, quem = null) {
    const regiao = regionInfo(p).guarda;
    if (!n && postoFacil(quem, p)) return guard(p, quem);
    if (!n) return guard(p, quem).map((v)=>Math.round(v * regiao));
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
    if (s.region.clan >= 0) addMerit(s, Math.min(30, 4 + Math.floor(j.challenge / 2)), 'campanha');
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
const capacidadeTerreno = ({ k, l })=>RULES.mundo.estoque[k]?.[l - 1] || 0;
const nodeCapacity = (p)=>capacidadeTerreno(tile(p));
function nodeStock(w, p, t) {
    return estoqueJazida(w, String(p), t, nodeCapacity(p));
}
function estoqueJazida(w, chave, t, cap) {
    const n = w.veins?.[chave];
    return n ? Math.min(cap, n.left + Math.floor(cap * Math.max(0, t - n.t) / WORLD.regenMs)) : cap;
}
function drawNode(w, p, amount, t) {
    const antes = nodeStock(w, p, t), left = Math.max(0, Math.min(nodeCapacity(p), antes - amount));
    w.veins = {
        ...w.veins || {},
        [String(p)]: {
            left,
            t
        }
    };
    return antes - left;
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
    if (type === 6) return s.bots.filter((b)=>noMapa(b) && (!level || b.levels[0] === level)).map((b)=>({
            p: b.base.slice(),
            level: b.levels[0],
            d: distance(b.base, s.base)
        })).sort((a, b)=>a.d - b.d).slice(0, limit);
    for (const { p, k, l } of pontosEntre(x - 40, y - 40, x + 40, y + 40)){
        if (k !== type || level && l !== level || same(p, first) || s.used[String(p)] > s.t || type < 4 && nodeStock(s, p, s.t) < 1) continue;
        out.push({
            p: p.slice(),
            level: l,
            d: Math.hypot(p[0] - x, p[1] - y),
            stock: type < 4 ? nodeStock(s, p, s.t) : undefined
        });
    }
    return out.sort((a, b)=>a.d - b.d || a.p[0] - b.p[0] || a.p[1] - b.p[1]).slice(0, limit);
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
            id: 'pesquisa_producao',
            nome: 'Produção avançada',
            valor: (s)=>estudo(s, 'producao')
        },
        {
            id: 'pesquisa_recurso',
            nome: 'Estudo do recurso',
            valor: (s, c)=>c?.k === undefined ? 0 : estudo(s, 'recurso' + c.k)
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
            id: 'conselho',
            nome: 'Fortificação e domínio',
            valor: (s, c)=>defesaCasa(s, c?.at ?? s.t, c?.cidade ?? !c)
        },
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
            id: 'pesquisa_guarnicao',
            nome: 'Guarnição (só na própria cidade)',
            valor: (s, c)=>c?.cidade ? estudo(s, 'guarnicao') : 0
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
            id: 'legado_carga',
            nome: 'Estrada dos mercadores',
            fator: (s)=>1 + legadoBonus(s, 'carga')
        },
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
            id: 'pesquisa_carrocas',
            nome: 'Carroças reforçadas',
            fator: (s)=>1 + estudo(s, 'carga')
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
    const l = SOMAS[chave];
    let a = 0;
    for(let i = 0; i < l.length; i++)a += l[i].valor(s, ctx);
    return a;
}
function modifierApply(s, chave, base, ctx) {
    return FATORES[chave].reduce((v, m)=>v * m.fator(s, ctx), base);
}
function modifierTime(s, kind, sec) {
    if (!(sec > 0)) return sec;
    sec = Math.max(1, Math.ceil(sec * studyFactor(s, kind)));
    const ramo = [
        'tech',
        'build',
        'train'
    ].indexOf(kind);
    if (ramo >= 0 && s.region?.conselho) sec = Math.ceil(sec * (1 - nivelCasa(s.region.conselho, ramo, s.t) * conselhoCfg.taxa / 100));
    const legado = legadoBonus(s, kind);
    if (legado) sec = Math.max(1, Math.ceil(sec * (1 - legado)));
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
    for(const k in ESTUDO_EFEITOS)if (![
        'producao',
        'carga'
    ].includes(k)) {
        const f = ESTUDO_EFEITOS[k], n = estudo(s, k);
        if (n && f.unidade !== 'nivel') add(f.texto[0].toUpperCase() + f.texto.slice(1), 'estudo_' + k, ACADEMIA[ESTUDO_FONTES[k][0][0]].nome, f.sinal * n);
    }
    for(const kind in TEMPOS){
        const ramo = [
            'tech',
            'build',
            'train'
        ].indexOf(kind);
        if (ramo >= 0) add('Tempo de ' + TEMPOS[kind].toLowerCase(), 'conselho_' + kind, conselhoCfg.estudos[ramo], -nivelCasa(s.region?.conselho, ramo, s.t) * conselhoCfg.taxa / 100);
        add('Tempo de ' + TEMPOS[kind].toLowerCase(), 'legado_' + kind, 'Obra do reino', -legadoBonus(s, kind));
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
        ].map((u)=>s.tech?.[10 + u] || 0),
        est: [
            0,
            1,
            2,
            3
        ].map((u)=>[
                estudo(s, 'ataque' + u),
                u < 3 ? estudo(s, 'resistencia' + u) : 0
            ])
    });
function kitPower(kit, u, stat) {
    const tier = Array.isArray(kit) ? kit : kit?.tier, branch = Array.isArray(kit) ? 0 : kit?.branch?.[u] || 0;
    const mast = stat === 1 || Array.isArray(kit) ? 1 : 1 + RULES.maestria.porNivel * (kit?.mast?.[u] || 0);
    const est = Array.isArray(kit) ? 0 : kit?.est?.[u]?.[stat ? 1 : 0] || 0;
    return tierPower(tier?.[u]) * (BRANCHES[u]?.[branch]?.m[stat] ?? 1) * mast * (1 + est);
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
function fight(a, b, bonus = 0, wall = 0, defense = 0, formation = 0, defenderFormation = 0, tiers = BASE_TIERS, defenderTiers = BASE_TIERS, traps = 0, trapPower = 1) {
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
    let pool = Math.min((armadas - desarmadas) * TRAP_DAMAGE * trapPower, sum(hp[0]) * COMBATE.armadilhaTeto), dealt = 0;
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
    const trapped = Math.ceil(dealt / (TRAP_DAMAGE * trapPower)) + desarmadas, log = [];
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
const lugarDe = (w, b)=>{
    const i = Number.isInteger(b.seat) ? b.seat : w.bots.indexOf(b);
    return b.ia ? i - i % 4 + b.ia.perfil : i;
};
function personalityOf(w, b) {
    const i = lugarDe(w, b);
    return i < 0 || b.human || b === w ? null : personalityAt(i);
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
    const nome = personalityAt(papelDe(b, i)).nome;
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
        16,
        17,
        8,
        0,
        3,
        22,
        18,
        42,
        6,
        21,
        19,
        26,
        7,
        23,
        45,
        20,
        25,
        24,
        46,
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
        36,
        5,
        1,
        16,
        8,
        3,
        39,
        28,
        24,
        37,
        40,
        38,
        29,
        41,
        27,
        17,
        14,
        11,
        13,
        10,
        12,
        15
    ],
    Conquistador: [
        2,
        28,
        4,
        0,
        7,
        30,
        5,
        1,
        29,
        32,
        35,
        44,
        31,
        33,
        34,
        48,
        47,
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
        42,
        4,
        32,
        1,
        43,
        3,
        45,
        33,
        44,
        28,
        48,
        12,
        10,
        15,
        11,
        13,
        14
    ]
};
function nextResearch(b, i) {
    for (let k of RESEARCH_PLAN[personalityAt(papelDe(b, i)).nome]){
        for(let n = 0; n < 8; n++){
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
    ][lugarDe(w, b) % 4];
}
function tratoCom(w, s, b) {
    return b.trato || {
        relacao: standingOf(b, w.t),
        objetivo: goalOf(w, b),
        pacto: pactTerms(w, s, b)
    };
}
const recovering = (b)=>sum(b.hurt) > sum(b.army) * .3 || b.region.breach > 0;
const SPY_FRESH_MS = PVP.espiaoValidoMs;
const RAID_SHARE = PVP.parcelaSaque;
function raidAssessment(w, b, i, spy) {
    const a = botMarchArmy(b, RAID_SHARE), intel = spy.intel || {};
    const r = fight(a, spy.guard, attackSkill(b), Math.ceil((spy.fort || 0) / 40), intel.defense || 0, activeFormation(a, 1), intel.formation || 0, combatKit(b), intel.tiers || BASE_TIERS, intel.traps || 0, intel.armadilha || 1);
    const perdas = sum(a) ? 1 - sum(r.left) / sum(a) : 1, saque = sum(intel.loot || []);
    const ousado = personalityAt(papelDe(b, i)).nome === 'Conquistador';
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
    if (w.human || w.fora || papelDe(b, i) > 1 || !b.levels[14] || allied(w, b) || standingOf(b, w.t) < 0 || distance(w.base, b.base) >= 24) return false;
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
const armyFloor = (b, i)=>Math.max(papelDe(b, i) === 1 ? 120 : 60, b.levels[0] * 25);
function armyGoal(b, i) {
    const ritmo = Math.min(1, Math.max(0, (b.levels[0] - 8) / 6));
    const sustento = Math.floor(rate(b, 1) * .7 / BALANCE.upkeep[0]);
    const desejado = Math.floor(armyCapacity(b) * ARMY_SHARE[personalityAt(papelDe(b, i)).nome] * ritmo);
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
    return Array.isArray(s.audit) && s.audit.length <= auditLimit && s.audit.every((x)=>x && Number.isSafeInteger(x.t) && Number.isSafeInteger(x.target) && x.target >= 0 && x.target < RULES.reino.vagas && typeof x.action === 'string' && x.action.length < 30 && typeof x.detail === 'string' && x.detail.length <= 200);
}
function adminOrder(w, payload) {
    return comOrigem('administracao', ()=>executarAdmin(w, payload));
}
function executarAdmin(w, payload) {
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
                    if (n !== d[i]) {
                        const ajuste = zero();
                        ajuste[i] = n - d[i];
                        moverReserva(b, ajuste, 'administracao');
                    }
                }
                detail = goods[i] + ' ' + (n > 0 ? '+' : '') + n;
                break;
            }
        case 'item':
            check(typeof item === 'string' && Object.hasOwn(itemsById, item) && integer(n, -10000, 10000) && n !== 0, 'INVALID');
            modifyItem(b, item, n);
            detail = itemsById[item].name + ' ' + (n > 0 ? '+' : '') + n;
            break;
        case 'wound':
            {
                check(index(i, 4) && integer(n, 1, 100000) && n <= b.army[i] && n <= freeBeds(b), 'REQUIREMENT');
                b.army[i] -= n;
                b.hurt[i] += n;
                detail = units[i] + ' · ' + n + ' feridos no hospital';
                break;
            }
        case 'provision':
            {
                check(b.levels[0] === RULES.legado.castelo && index(i, RULES.legado.projetos.length), 'REQUIREMENT');
                const falta = legadoPlano(b, i).falta;
                check(sum(falta) > 0, 'EMPTY');
                credit(b, falta, 'Ensaio de obra do reino');
                detail = 'Insumos de teste · ' + RULES.legado.projetos[i].nome;
                break;
            }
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
            if (!i) abreRegioes(b);
            detail = names[i] + ' → Nv. ' + n;
            break;
        case 'tutorial':
            {
                check(b.carteira?.ambiente !== 'producao', 'FORBIDDEN');
                check(!!b.story && [
                    0,
                    2,
                    3
                ].includes(n), 'INVALID');
                if (n) {
                    check(b.story.regioes.includes(n), 'REQUIREMENT');
                    b.story.regioes = b.story.regioes.filter((r)=>r !== n);
                    detail = 'Cena da expansão reposta · ' + REGIOES[n - 1].nome;
                } else {
                    b.story = {
                        ...storyNew(),
                        prologo: true,
                        premio: b.story.premio,
                        capitulos: b.story.capitulos,
                        regioes: b.story.regioes
                    };
                    detail = 'Tutorial reiniciado';
                }
                break;
            }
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
            check(index(i, research.length) && integer(n, 0, researchLimit(b, i)) && !b.jobs.some((j)=>j.kind === 'tech' && j.i === i), 'REQUIREMENT');
            if (i === ESTUDO_UNICO.tributos.i && n !== b.tech[i] && b.estates.lands.length) accrue(b, b.t);
            b.tech[i] = n;
            detail = research[i] + ' → ' + n;
            break;
        case 'vigor':
            check(b.carteira?.ambiente !== 'producao', 'FORBIDDEN');
            check(integer(n, vigorReserva(b), VIGOR.maximo), 'INVALID');
            b.vigor = {
                ...vigorRegistro(b),
                n,
                t: b.t
            };
            detail = 'Vigor de teste → ' + n;
            break;
        case 'moedas':
            check(integer(n, -1000000, 1000000) && n !== 0, 'INVALID');
            carteiraIniciar(b);
            check(b.carteira.ambiente !== 'producao', 'WALLET_ENV');
            if (b.carteira.ambiente === 'local') carteiraAmbiente(b, 'ensaio');
            carteiraLanca(b, {
                q: n,
                tipo: 'ajuste',
                origem: n > 0 ? 'administração' : 'carteira',
                destino: n > 0 ? 'carteira' : 'administração',
                ref: 'teste'
            });
            detail = 'Moedas Reais de teste ' + (n > 0 ? '+' : '') + n;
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
function territorioDiagnostico(b) {
    const nivel = b.levels[0], impedimentos = [], avisos = [];
    const regioes = REGIOES.map((r)=>{
        const l = CITY_LOTS.filter((x)=>x.regiao === r.id), c = (u)=>l.filter((x)=>x.uso === u).length;
        return {
            id: r.id,
            nome: r.nome,
            castelo: r.castelo,
            aberta: regiaoAberta(r.id, nivel),
            principais: c('principal'),
            produtivos: c('produtivo'),
            usados: l.filter((x)=>lotOwner(b, x.id) >= 0).length
        };
    });
    for(let n = nivel + 1; n <= Math.min(MAX_LEVEL, Math.max(11, nivel + 1)); n++)for (const [i, k] of castleNeeds(n)){
        if (i === 12 || typeActive(b, typeOf(i))) continue;
        if (UNLOCKS[i].nivel > n - 1) impedimentos.push('Castelo ' + n + ' pede ' + names[i] + ', que só abre no ' + UNLOCKS[i].nivel);
        else if (!castleLock(b, i) && b.layout && suggestParcel(b, i) === null) impedimentos.push('Sem lote para ' + names[i] + ' (castelo ' + n + ' pede nível ' + k + ')');
    }
    ;
    (b.layout || []).forEach((p, i)=>{
        if (p > 0 && !lotUnlocked(p, nivel)) impedimentos.push(names[i] + ' está no lote ' + p + ', sob a névoa');
    });
    const x = nextInvestment(b, 0);
    if (x) x.d.cost.forEach((v, k)=>{
        if (v > b.r[k] + collectable(b, k) && rate(b, k) <= 0) avisos.push('Falta ' + goods[k].toLowerCase() + ' para ' + names[x.i] + ' e a cidade não produz: colher no mapa');
    });
    const anexos = (b.layout || []).filter((p)=>p < 0).length;
    if (anexos) avisos.push(anexos + ' construções dividem lote e ganham o próprio quando a região abrir');
    return {
        nivel,
        regioes,
        impedimentos: [
            ...new Set(impedimentos)
        ],
        avisos,
        proxima: x ? names[x.i] + ' · nível ' + (b.levels[x.i] + 1) : null,
        expansao: b.story ? storyExpansao(b) : 0,
        tutorial: b.story ? storyDiagnostico(b) : null
    };
}
function adminOverview(w, remote = false) {
    return {
        now: w.t,
        offset: w.clockOffset || 0,
        players: governors(w).map((b, i)=>({
                id: i,
                territorio: territorioDiagnostico(b),
                name: b.cityName || (i === 0 ? 'Valedouro' : remote && i === 1 ? 'Altamar' : rivals[i - 1] + ' · IA'),
                vigor: vigorInfo(b),
                producao: goods.map((_, k)=>rate(b, k)),
                consumo: upkeepPerHour(b),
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
                giro: goods.map((_, k)=>limiteLocal(b, k)),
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
function diaGovernado(w, s) {
    const d = gameDay(s.t);
    if ((s.stats?.diaVisto ?? -1) >= d) return;
    bump(s, 'dias', 1);
    s.stats.diaVisto = d;
    if (s.region.clan >= 0 && allianceOf(w, s.region.clan)?.leader === governors(w).indexOf(s)) bump(s, 'lideranca', 1);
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
const ESCALA_MERCADO = 1000;
function liquidarMercado(bruto, taxa, peso = 1) {
    const base = bruto * ESCALA_MERCADO, custo = bruto * Math.round(taxa * ESCALA_MERCADO);
    check(Number.isSafeInteger(base) && Number.isSafeInteger(custo), 'MARKET_LIMIT');
    const recebe = Math.floor((base - custo) / (peso * ESCALA_MERCADO));
    const entregue = recebe * peso * ESCALA_MERCADO;
    return {
        recebe,
        parcelas: [
            base,
            entregue,
            custo,
            base - entregue - custo
        ]
    };
}
function marketInfo(s) {
    const m = RULES.mercado, l = s.levels[MERCADO] || 0, d = gameDay(s.t), r = s.region.market;
    const capacidade = m.capacidade * l * l, limite = capacidade * m.enviosPorDia;
    const enviado = r && r.sentDay === d ? r.sent : 0;
    return {
        nivel: l,
        capacidade,
        taxa: Math.max(0, Math.max(m.taxaMinima, m.taxaInicial - m.taxaPorNivel * l) - estudo(s, 'taxa')),
        limiteDia: limite,
        enviadoHoje: enviado,
        restante: Math.max(0, limite - enviado)
    };
}
function trocaInfo(s) {
    const m = RULES.mercado.troca, l = s.levels[MERCADO] || 0, d = gameDay(s.t), r = s.region.market, limite = m.limitePorNivel * l * l;
    return {
        nivel: l,
        taxa: Math.max(0, Math.max(m.taxaMinima, m.taxaInicial - m.taxaPorNivel * l) - estudo(s, 'taxa')),
        limite,
        restante: Math.max(0, limite - (r && r.swapDay === d ? r.swap : 0))
    };
}
function trocaPlano(s, de, para, n) {
    const m = RULES.mercado.troca, i = trocaInfo(s), valor = n * m.valor[de];
    return {
        ...i,
        valor,
        ...liquidarMercado(valor, i.taxa, m.valor[para]),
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
    if (valueWatcher) valueWatcher(s, 'troca', de + '-' + para, p.parcelas);
    book(s, paga, 'Mercado · troca');
    s.region.market = {
        ...s.region.market || {},
        swapDay: gameDay(s.t),
        swap: p.limite - p.restante + p.valor
    };
    credit(s, ganha, 'Mercado · troca');
    bump(s, 'trocado', p.valor);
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
    const calculos = a.map((v)=>liquidarMercado(v, info.taxa));
    const load = calculos.map((x)=>x.recebe), tax = sum(a) - sum(load), d = gameDay(s.t), r = s.region.market || {};
    if (valueWatcher) calculos.forEach((x, k)=>{
        if (a[k]) valueWatcher(s, 'envio', String(k), x.parcelas);
    });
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
    if (marchWatcher) {
        const j = s.jobs[s.jobs.length - 1];
        registrarCargas(s, j, 'envio', 1);
        marchWatcher(s, j, 'taxa/caravana', a.map((n, k)=>n - load[k]));
    }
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
            if (marchWatcher) marchWatcher(s, j, 'destino/caravana', got.map((v)=>v ? -v : 0));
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
const rallyCapacity = (s)=>Math.floor(marchSize(s) * (1 + RULES.salao.capacidadePorNivel * (s.levels[SALAO] || 0) + estudo(s, 'convocacao')));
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
    check(Array.isArray(a), 'INVALID');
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
        ].map((u)=>avg((k, i)=>k.mast?.[i] || 0, u)),
        est: [
            0,
            1,
            2,
            3
        ].map((u)=>[
                0,
                1
            ].map((n)=>avg((k, i)=>k.est?.[i]?.[n] || 0, u)))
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
    const wall = wallBonus(b), bonus = attackSkill(s, j), defense = defenseSkill(b, s.t, true);
    const result = fight(total, guard, bonus, wall, defense, j.formation || 0, b.strategy.formation, rallyKit(all), combatKit(b), b.traps, 1 + estudo(b, 'armadilhas'));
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
    if (!result.win) bump(b, 'defesas', 1);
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
            const temIA = cidadeIA(b) || all.some((x)=>cidadeIA(x.b));
            if (temIA) for (const x of all)x.j.saqueIA = true;
            comOrigem(temIA ? 'ia' : '', ()=>book(b, taken.map((v)=>-v), 'Saque por ataque conjunto'));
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
const wishYield = (s, k)=>Math.max(RULES.abastecimento.pocoMinimo[k], Math.floor(rate(s, k) / 2));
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
        const j = {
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
        };
        book(s, c.cost.map((v)=>-v), 'Forja', custoFila(j));
        s.jobs.push(j);
    } else if (type === 'enhance') {
        const x = gearItem(s, d.n);
        check(x && x.plus < e.aprimoramentoMax, 'REQUIREMENT');
        check(!gearLocked(s), 'GEAR_LOCKED');
        const c = enhanceCost(s, x);
        check(forge >= c.forja, 'REQUIREMENT');
        check(itemCount(s, c.mats.id) >= c.mats.n, 'NO_MATERIAL');
        check(c.cost.every((v, k)=>v <= s.r[k]), 'INSUFFICIENT_RESOURCES');
        modifyItem(s, c.mats.id, -c.mats.n);
        book(s, c.cost.map((v)=>-v), 'Aprimoramento', {
            classe: 'enhance',
            material: {
                ...c.mats
            }
        });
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
    devolverCusto(s, j, 1, 'Forja · arsenal cheio', 'arsenal');
    devolverMateriais(s, j);
}
function devolverMateriais(s, j) {
    const { id, n } = j.mats, cabe = Math.min(n, itemLimit - itemCount(s, id));
    if (cabe) modifyItem(s, id, cabe, 'devolucao');
    if (n > cabe && (s.human || s.story || s.seat === -1)) {
        postAdd(s, {
            id: 'forja-' + j.id,
            cat: 'presentes',
            titulo: 'Materiais da forja',
            importante: true,
            texto: 'Libere espaço na mochila para recolher os materiais devolvidos.',
            itens: {
                [id]: n - cabe
            }
        });
    }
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
const emFaixa = (n)=>n > 0 ? Math.round(1.15 ** Math.round(Math.log(n) / Math.log(1.15)) / 10) * 10 : 0;
const RANKING_RESERVADO = [
    'forca',
    'desenvolvimento',
    'abates',
    'coleta',
    'conquistas'
];
function rankValue(w, b, id) {
    if (b.aprox && Object.hasOwn(b.aprox, id)) return b.aprox[id];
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
            b
        })).filter((x)=>noMapa(x.b) && (!x.b.reservado || !RANKING_RESERVADO.includes(id))).map((x)=>({
            ...x,
            value: rankValue(w, x.b, id)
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
const voltaDe = (j)=>j.voltaMs ?? travelDuration(j);
const marchaVolta = (s, j)=>j.kind === 'back' ? Math.max(0, j.end - s.t) : j.kind === 'hold' ? j.duration : voltaDe(j);
const entre = (a, b, f)=>[
        a[0] + (b[0] - a[0]) * f,
        a[1] + (b[1] - a[1]) * f
    ];
function marchaTrecho(b, j) {
    const casa = j.route?.stops?.[0] || b.base;
    if (j.kind === 'back') return {
        de: j.parte || (j.frac === undefined ? j.p : entre(casa, j.p, j.frac)),
        ate: casa
    };
    return {
        de: j.parte || casa,
        ate: j.p
    };
}
function marchaPonto(b, j, t = b.t) {
    if (j.kind === 'hold') return j.p.slice();
    const { de, ate } = marchaTrecho(b, j);
    return entre(de, ate, marchProgress(j, t));
}
const marchaFalta = (b, j, t = b.t)=>j.kind === 'hold' ? 0 : distance(marchaPonto(b, j, t), marchaTrecho(b, j).ate);
function marchaRetirada(s, j) {
    if (j.voltaMs === undefined) return {
        ms: Math.max(1, Math.ceil(travelDuration(j) * marchProgress(j, s.t)))
    };
    const p = marchaPonto(s, j);
    return {
        ms: Math.max(1, Math.ceil(j.voltaMs * distance(p, s.base) / distance(j.p, s.base))),
        parte: p.map((v)=>Math.round(v * 100) / 100)
    };
}
const DESVIAVEIS = [
    'gather',
    'attack',
    'scout',
    'cacar'
];
function desvioBloqueio(w, s, j) {
    if (!j || j.kind !== 'out') return 'Só uma tropa a caminho do alvo pode mudar de destino.';
    if (!DESVIAVEIS.includes(j.action) || j.rally || j.partner) return 'Esta missão não aceita outro destino.';
    if (j.ponto || town(w, j.p)) return 'Uma marcha contra outro reino não muda de destino. Você pode recuar.';
    return '';
}
function marchaDesvia(w, s, { i, p, action, alvo }) {
    const j = s.jobs.find((x)=>x.id === i);
    check(j && !desvioBloqueio(w, s, j) && DESVIAVEIS.includes(action), 'DESVIO');
    check(!same(j.p, p), 'INVALID');
    check(!town(w, p) && !(tile(p).k < 4 && pontoOcupado(w, p)), 'DESVIO');
    const de = marchaPonto(s, j).map((v)=>Math.round(v * 100) / 100), expedidas = s.region.dispatches;
    s.jobs.splice(s.jobs.indexOf(j), 1);
    j.a.forEach((v, k)=>s.army[k] += v);
    act(s, 'march', {
        p,
        a: j.a.slice(),
        action,
        formation: j.formation || 0,
        officer: j.q,
        ...alvo ? {
            alvo
        } : {}
    }, w);
    const n = s.jobs.find((x)=>x.q === j.q && x.kind === 'out');
    n.parte = de;
    n.voltaMs = n.end - n.start;
    n.end = s.t + 1000 * marchSeconds(w, s, p, j.a, de, action);
    s.region.dispatches = expedidas;
}
function marchaAcoes(w, s, j) {
    const anda = [
        'out',
        'back'
    ].includes(j.kind), conjunta = [
        'capital',
        'assist',
        'rally',
        'wrally'
    ].includes(j.action) && j.kind === 'out';
    return {
        acelerar: !anda ? 'A tropa está parada no destino.' : itemJobs(s, itemsById.march25).includes(j) ? '' : 'Marchas imperiais, de ajuda e de ataque conjunto não aceitam aceleração.',
        recuar: j.kind === 'back' ? 'A tropa já está voltando.' : j.kind === 'out' || j.kind === 'hold' && [
            'gather',
            'assist'
        ].includes(j.action) ? '' : 'A tropa está presa a esta missão.',
        desviar: desvioBloqueio(w, s, j),
        estandarte: j.kind === 'out' && ![
            'gather',
            'scout',
            'assist',
            'send'
        ].includes(j.action) ? '' : 'O estandarte só ajuda quem ainda vai lutar.',
        conjunta
    };
}
function marchaAcelerada(s, j, n = 1) {
    const falta = Math.max(0, j.end - s.t);
    let depois = falta;
    for(let i = 0; i < n && depois; i++)depois -= Math.ceil(depois * itemsById.march25.amount / 100);
    return {
        falta,
        corta: falta - depois,
        depois,
        chega: s.t + depois
    };
}
function marchaLimite(s, j) {
    let n = 1;
    while(n < 10 && marchaAcelerada(s, j, n).depois > 1000)n++;
    return n;
}
function marchaEstandarte(s, j) {
    const ate = Math.max(s.t, s.buffs?.ataque || 0), dura = itemsById.buffAtk1.amount * 1000;
    return {
        bonus: RULES.bonus.ataque.pct,
        ativo: ate > s.t,
        ate,
        cobreAgora: ate >= j.end,
        depois: ate + dura,
        cobreDepois: ate + dura >= j.end
    };
}
function validParte(j) {
    if (j.voltaMs !== undefined && !(Number.isSafeInteger(j.voltaMs) && j.voltaMs > 0 && j.kind === 'out' && j.parte)) return false;
    return j.parte === undefined || [
        'out',
        'back'
    ].includes(j.kind) && Array.isArray(j.parte) && j.parte.length === 2 && j.parte.every((v)=>Number.isFinite(v) && v >= 0 && v < size);
}
const COLETA = RULES.coleta;
const FRENTE_SAFRA = Array.from({
    length: MAX_LEVEL + 1
}, (_, l)=>ramp(RULES.safra.coleta, l));
function coletaRitmo(w, s, p, a) {
    const frente = a.reduce((n, v, u)=>n + v * COLETA.porTropa[u], 0), teto = (COLETA.tetoBase + COLETA.tetoPorNivel * tile(p).l) * FRENTE_SAFRA[s.levels[0]];
    const bonus = (1 + estudo(s, 'coleta')) * (1 + COLETA.logistica * logisticsExtra(s.tech[0])) * (1 + COLETA.castelo * Math.max(0, s.levels[0] - 10)) * (1 + gearBonus(s, 3)) * territoryBonus(w, s, p);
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
    const viagem = sum(a) ? marchSeconds(w, s, p, a, s.base, 'gather') : 0, ciclo = 2 * viagem + segundos;
    return {
        ciclo,
        horaCiclo: ciclo ? Math.floor(3600 * quantidade / ciclo) : 0,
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
    delete j.parte;
    delete j.voltaMs;
    registrarCargas(s, j, 'ocupacao', 1);
    w.used[String(j.p)] = j.end;
    s.jobs.push(j);
    return true;
}
function devolverJazida(w, b, j, n) {
    if (n <= 0) return;
    const devolvido = -drawNode(w, j.p, -n, b.t);
    if (marchWatcher) {
        const k = tile(j.p).k, d = zero();
        d[k] = devolvido;
        if (devolvido) marchWatcher(b, j, 'devolucao/jazida', d);
        if (n > devolvido) {
            const excesso = zero();
            excesso[k] = n - devolvido;
            marchWatcher(b, j, 'teto/jazida', excesso);
        }
    }
}
function fecharColeta(w, s, j, colhido) {
    const k = tile(j.p).k, retirado = j.loot[k] || 0, leva = Math.min(colhido, Math.max(0, cargo(s, j) - (j.saque || 0)));
    registrarCargas(s, j, 'liberacao', -1);
    devolverJazida(w, s, j, retirado - leva);
    j.loot = zero();
    j.loot[k] = leva + (j.saque || 0);
    if (j.venceu && j.saque === undefined) j.saque = 0;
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
    const ms = voltaDe(j), x = pontoOcupado(w, j.p);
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
    registrarCargas(b, h, 'liberacao', -1);
    if (!r.win && sum(h.a)) {
        const cabe = Math.min(h.saque || 0, cargo(b, h));
        if ((h.saque || 0) > cabe) {
            devolverJazida(w, b, h, h.saque - cabe);
            h.saque = cabe;
        }
        const antes = h.loot[k], leva = Math.min(colhido, Math.max(0, cargo(b, h) - (h.saque || 0))), alvo = Math.max(leva, Math.min(antes, Math.max(0, cargo(b, h) - (h.saque || 0))));
        devolverJazida(w, b, h, antes - alvo);
        if (alvo < antes) h.limite = 'carga';
        h.loot = zero();
        h.loot[k] = alvo;
        h.colhido = leva;
        h.start = b.t;
        h.end = b.t + (alvo > leva ? coletaSegundos(w, b, h.p, h.a, alvo - leva) * 1000 : 1000);
        registrarCargas(b, h, 'ocupacao', 1);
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
        const saqueAnterior = h.saque || 0, preservado = Math.min(saqueAnterior, cargo(b, h));
        devolverJazida(w, b, h, devolvido + saqueAnterior - preservado);
        const guardado = salvo + preservado;
        if (h.venceu || saqueAnterior) h.saque = preservado;
        h.loot = zero();
        h.loot[k] = guardado;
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
    if (papelDe(b, i) < 2 || fase < 4 || !slotDue(fase, 8, (4 + i) % 8) || b.levels[0] < PVP.casteloMinimo || !b.levels[3] || recovering(b) || b.jobs.some((j)=>j.p)) return false;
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
const vigorCabe = (s)=>Math.max(0, Math.min(VIGOR.maximo - vigorTotal(s), VIGOR.pocaoPorDia - vigorDia(s)));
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
const RELEVO = "?qtmO04321NqO60220Pn@q102@V9A000mO6P3?ft0PS0@68e160Lq043N0tee41h6m8QW08402H83002000eA@0000010000804P1?2e02T000He1400<000L02P000P0H860e84420800<g040@00@80003007020<@0B2P10010PP000608090X@0000@P01L>8HH6H60@00Nq1T0@04q<010R1e70@00H@P0P0001@P100810@8<P0308@0@001qf86H6@<<P1Ttm190P008100@R1P30430e00PT0BP34<38mn1000HP3388L82<03B0100<38e030L83100001008PT10R70>0P000004004<0@?C2@0@H0S0H@@40<0>00600P10P168H800800P30P00@P1463>0P0300h4>4000A4B6@02H0S@@eQ4041e0H8e8000P100@HP0H0e410200003L0SC061703PAL>0002<m0P04g0Sm0PQ8V4WP1s1PA0e30000P@P0q4830@0140<2n0220<420093H40>000e0P08207e800A408P1eA6CPP0800000006m800@43L2>Tf74T000P4002e442e00@0e0e300@H00B800020B0QP1PA001000H2e9028000P<HBLP4100f8002B0?RtP130@00400LH00<000240m0007@@P30600H000004000ee18T17200gA00460@T?P074000800H@0840A0180@00060@P10001@000R04000eP1001702@sA0243e00<0@@010000P000H00P0CH000@0T9<T1001g00@@09P008PP0009?00qh300e3A08060B030010e00e@P0016<80800eO>q380C40L@0010Q904H@0P1N@0gS4000004q1?0T0?1R14m@0m0e80040L0e40PtL6Jg0R00n@8P3>9@0>L84P1>O<230030000N2T041P>F0NPQ1T0g9P0<0s00607L04@P1010e@82061P0q@00P06N<060470001I401170<B0W031492060OPt<048<000P080080q0207000e1000@40B0H0800<@Pf4010208R@60300130037090244H0000O860e0e30<30@0e0048P4000@0@00H0P1<0200404001200104026010170Q3200qL6IP1P40XSAH8@@20P0010L@>0110041P0g0060<0P7P13P00R04PA0000R42H3Tm?@@0VH014@68gmSP090@0B0e0R@008@00P18<0<00sT9C2P0Q00mf0002e80400A>@0PCH02800@V02011PP100P40P0P0@<0PQ44410eL8sS?e00P0e3000PP00140C8e000HD004004040P1e1202000QPP1@L0214440PT@8<32m8011Q9843T300182<@0340LL004h0<08000P34032002e36mm0900062a>04<20qCm80P0804e301e800e0200L@400T0I@e90H0SH0T38340184@8A200448@003004SeH@@080m@R01e90100200TPT00P9PIP?0400A0e7et00004@<ee8000PP003006WP08A0001HT1300P7000014P400e00Q0=8000gTQL0P34000HL0P902170100004TP08P02P0mT7C006>00P3260000e00208H0002t3H0000040HN402B20>03000@80n2@072P0P1QPQ@4qef004000@0P1040H008m3s1e@<000800t8@0860V0P0H0@@8q0@8tP0P09fP4P4mPe004006e0416L0>00<H6<1Pf4006H20gf000<000P0@20@<T0e<hP330?g10P0mPm0HaPWIe1008N0>4NN40804A00@2874RS18000010@@000@20H>Rm7607m<0H00Pm8J?1I@e000@N040sn0082?N0020060440L000e5@eP0<3P08@42n<L07eH400008I414@@0002e?040811006>F0V800>0480H022s9e0214<00<e41QmP000@000040e4@82<0m3@e702<020@04H40d8e0<060PfP3Rne7000086000003003020800200B0he780P00e1F0e0@Pe00eP02L0e00700Q010PP100208H011000003040<P0602002P0@0000q1q0P0P4P100e1080000280P1110P126000@e7300P8LSn40822N0HP0400120P430L2P0120e04P10000P1080q722>P3Bn00PAe44<0P0H2P7080<Ve10882800Pam00N0P0000e0<PtPPA0<f400q34@H0LP1000@e00BPPP1400O00<0e180H3800PQI00m0P1e4eL080?01h48e7020Te@@0P03Q000P103e0P0m30s00L0e3@080@eP00Nm7@1P1P7q70H6803s@HR30208P1e00377S<000064000mP0H01P0P3A@8P1eP?HLTn00010603@N0@06D0H40AR00P1Pn0W70Q<00e0L0020001@0000P3e00e1P1f980A002R1004PA0e0040q<004Q3021Qet701002e@H0@04301200>3n0210g300010010340000mP0Pf00T0@<H00230<10Pt?P30HR0ne0P10282480>0IP30?L6000@000P46PP070e0Ph0Pe8@0e0@<21<0008>0C0mS2L@P0000104L0401020m@0P102100V03n08<3P0RO04Q@e0h1H<T1H0?00>0P0qW000P0000200L0002000e@0e00<@00710n0@86T0WC8961e1700<m3H0H40Lq0e81P00s1@02029e@004000e@09084e1<<301@PABm0Q32@>V03701@831ge?8Hm089070S?O81700?Pf0<011P7e0>Pt101VPW10e02Rm9073gLs34>830?60sP7H081442O07>s08810O0R0821@@2H06Pe1<021?10P04TeH012HmW70B0R16D0P04s0<6401C0>8L28000NHP0@41000H00002HP30>20010m0@PA2@e7h01@60000008t02V000000080H00140T000340Pe0001>8O60L400O081@P07PP0200e7011000mn020000Ph700P800100@0008901h100s?0600e00PL00q000N070048P400002P1e040P00@<5006>0020800000120s1H02O@40<0004mP00441m010eqH08e0200P6eP0PQ10L80T060008e9P004020@H0qq12P<0800000000HP10W1@Rt000m1010P4eP1SS10000P0?P04@03088802P000q8104O091H2060P0m000s310L000P7071P<@P<6?0e140m8100Le0201H@000000q1e4>m1OR08P?0etIH00q?100H0O0pe7>Pn@08274P34enn0880e0R30fQ1@0002q0mI4e3B0008<@0s0H02P7000e320300830m0AP34008@Vf0L@0@0P00S040000200010e10040>HP0T0q8013@00P128300000<00P0?20000Q0m1100P0P18@00@0400000e1100ROmQ74em9P1140P0120680100<08P07m0000R0@00e0091080<0@0@20000031816Hqt4800003P24e122A20Q100L08404e0800T1000g112@040q1P0P?>000320800eqh0000031P30e1431001100PP4048e00<@0?1e901@00400P1P0Tnt90074@H0eeQSX10@03Pq1028<S3400>0e00700ne03<10>1@200T0030003Q10et?006HPP0en11P1e1h70H027P46N400LVe04600mn7230342N002400300116:1@L2042mP140d3103P1Ph3H0<s474401He?Q000e1efO62834N400O000080?AB@RH80B>Qn0180>708700034e0LL>00480sP<V120RA@eIL4H68>0P0N0e30@03B0@q8042m1700H0250P78H830P1L@e007200084HP@0e1<0400<@80009PP00@0340H80204e90420@P093?8ee000eqPP804000000PQ00e1>00000P102P10000e044008020H0I000044080O0@20@8PTWQ000P40P100300q120040000@0030000e08900000@e0@0000P41HmQ0?400010L2000P70T72860<6@010<68<0H0060010P1@00<g24@0>B040Pm78m01Q<0400080440<0<067PL0174008402e80<@@q001PP7300ek2se4<mP8H2I00P00300080000Pq0H0m067eHP3040qeC00010>@0LH000e?340T040H00ef0W3A010007100811070n<HLm16201000>0eP0mT700L@PHe0P00?20m00<0@c0P@00W103<@0020Q007168180eH22P80P0044P00m070900PQ01000H00Pe00s0030000W020<@002e0C4V0<0080PH4RP10e@00<P01641e;0T00?000@0L02Q80q<02000e60LP0R44?400<408@@000346e100k008001<<0408<400000e0T804010002010e<0001130L400001Hm40e0264e3@0400800000600Q3000000P14I00Pf00@R4A2Pm@000130P0P1003sL6P000>40000H00L002P000P03860>0QQQ?I0P4090D2nQ341I000046013<001s4410P0H60010@0f3fe3010000VP78741Hg?10T?00066fQ3<0022B0@m03400P1P00><P0@>00A6g411en10@B002413P1<3@q70@:@00C<>C41N00OPhI1e7J00PO20016@e1P?82s6q82P8e10mO48240000T7eq70H0P40QH0L<1N00@P1C2P4e9041400641eQ06@6e4qI201P3PQ?L001R00041Pn?10@002P90mm380@001200Pe4290004<00ee10e710WM4P1P9P17L2e0T01181PfH20V014P8089@06P0<0V000?041208mD00e@200<2e010P01000484P0e9P1m08R@030828@000>P0006@00P10>003200PS10qA000L40008P0300L00001P?P0<00Pf0008282000>0H00q00002IN60>0P0013STeP92><6008q8400>0288002P0282T3000H0064e1B@m00q7000Pnq80>0e000004m4<28>L@PHPe000<04?HB400@04711801PI@06PQ00e00L0010@em0P7801@0008P08P1N80Tm1e000HP890s348m1470A8>30Hm0?0S0Pe0>@e10@B0f101r00@PC0P000R3m84qQ0m@02Qe1@04R1eI2800h1608Pq028300s08PP3e0L80>21Q1200?000911NeA8q4@0007211000R1@@0001P33000m020004q10PP<HRL08002102400H00P100e10q8@030>8100P0210e04200?000<0010eP4e32e8HH0s00044?00000m4000e0q30fe143@<000e@00e3<308P1cP00020000@2S14m80e4H>QS84?@@0849?@00P3B80QQT40180P40000g3800@e4000<0280000R7A0eH000@H00126Pe0U==s9@0P02HRQQH>P0H06020038S@@0P?m000L4008440Q7S0270>0A@2@0200n708Hs1e0@00@P1f8<e00000R0018R@P80<8100Q84004n0eh7W?41OPeP=@00010>0@8s3200000e108<?06010403@@41090H4RP400000000@R?f@m7WqP7Im00000<Pe<T9202<00@B2H<3@0022@0C@P4701000>002@0600004Th1PI07m108o0000H<eSO412P9H>@@<00@3H0>67P00mP3?002380004m1270000<22P1P48>0@228T10I2SO020PQnCHm<0101W<00SQA0@P380002000P4000?@000?6a0240080P6<1R32e32s000e3f3eL>006010001n3000n02e40R0P14040>qI0PT4<?4>01AB0682070P16q7P1e1h3eOL60600P1P1S080<e11e00480104<0@4@0P000?0>Q?@e00@<03P01e4603efI2Bg<L8<000OP1008V?07fe00<103138004B0001P3002B0P0PPm03P10P04004C00LP?H8m008eC001L648<e000P30323@@60R0406010000000f0@27eA>004000N00m0N00e0P10I0e16<04mm0000O2080P9906e?0m010e01<00210TW8QN<08@00B<0mIL20R7003@0P10L06f91022h3000010e80H0eP31400802820T700L081m000<0mt@<8TQ00L000S0t07P?2000S0001<30e000@PQ314800P10>2W91000L0P1AT<0et0<00010P000L0287076400R0032q100@40e0P31>L00m001Vt0>m18B00PfeL0eq0H00068010HH00890624H0Rn030P1>0040e1PS3q700Tm401t0qm000000208eqH0e0P@g0612mH40>ef409eL0S704P1V1091eQe?7840049H01t94<000ee1<080m18e08@P041@me81N0Q04f3H020@LR36h0104Qe<>009083eP3s174000e83L0<000<e000P180@LmI6q03041<@420q8470<2222310>10?0f300Ls390PP1404HP@200<P906P1@0<4464@26002He<Q0e08700HP7Q74080076g740Hst180e8600HmP3PPmSC2401C0864000e?400ffQf10@e100@e10080@P360sO800T?0@0I@N08P@P1e@P3R11V1t0@4?00P@eL40fW1e100P0<0RP00010g00<0m?m000800PA@0000C00P1P7PQ1P3s4e8810e@0t820W0030440PH010000HP0004@84200@0Qefm00@600077e7003eLq0190L08e0>860H@0>0<010H0000PP0P0P08@@40P4P4th1f11100@P7AP?081eHP00@0801e3:HT30PH41<P000@0P10P00m02HHP?4f3P<Ws0R33201@47QP?HH10I00222900P3B04314Q000P4P44@PA0000H00TO0@>P0P?4qHP10201B481m<@q02qP1B44H02R4P0<7@0W0P0R1082P0B0010@40478P?P0PL8qm0A02@20400mHR8P7me1000@02R@40<Ng101H007LeS41TPP70000<7q1Ie1eHPqe400R@T0<300HR009e10000e40P10Q9<g100H0440066241370P04>231070PI4mQm00TO40L8010RH1007000CP74P102@80A008<q00000?96108e388P022600n80RQ10mO0P80000Pn1C6>e800000P1000001008@H00q0P3@000mS3e1P0VO>038120130eC00902BP7Q3s140H00000P1000@e1000PI0883S1P0R0P03e1217O@0N84?0026PS03A<8N010Ie100m010000e801@H0<P3610000a0PP0000P8140470<4H8<0@2SPW3T3T0@0feQ0210P1160e0PH0@P<0@V3<0e00080PfH00H002H0073<0LH80e02P?1m30@0P1SS1c300Q840e0PA0PP0LPtI80P980010T000m004PP1>S<0Lq@0e4NP70P300003T379310m8<T@0eS0PW0s3Tf@0RtH006800P1q10000487H0s4hCPt<H0241@0e4hm0>1424@8B480344071440CP0S?nP44m810Sm10020@020087sSPQ8@0P0QH000Pm0<B800@H@4000080?300814VQ<80H<0P10XYQ000PQ000H0<s3@01200Phm0000mHHmm01eeH08008T<c100<P<q0028H>101081P10PP000200Hg7@01420Ptn1060q4mem118eI042T074<10P0280002HH<0<1<4Jg01eP080140@0sHPQ0P0Pq33061TPm8@008e1046H0>0<Qe010m1000eA8@00H0Le80em14P08H000H0P0TI0m30N620Pe=@H210100204>8m00000m002@@20000n0T0H0em1400nn3@0P@01ge0e40q?201e<B<73221@004?e@01e00n0L0208@0<0m06700mn0448f7@q00t032e1e00e?4P4P0R2<>L83f000NeC02P02Q0q0<400<e9@0830@PL00>0Q3Pm82t1W3mQm1000H00414008TP71Q01@V7D00@01009@0028P?@<e00H0001T0R0Pn82C0q3mSP1400H0088001021?1PP10P1C44@e1@2220008T74He00P010000200W1220e4m713H@0q00H800032092e1000034000080@40000H60H0m0010808020463600P0s73?em1e10e80103SP10f300002890000PA0PQ31000N0e0060<mh120L<0=0R10etS3ee0000e80e32Sm3TS390m@P810P00030R012P00P0P1L<80m112TLq092230PtQ0PPP1000I0g702L0mS0?0P1e<10P180603000eT00243ge908104mnt1900706CP0P01S0<6482>04L@0V8HX00em106@H0>66m000000422PQL082@@meCRLTP70?3e1S1>R00N0q1q1m087<A@81e0Q3P<PPPO<6<800800L060SP3060P8P34mt772?30P71020080L0e3e128<0000002K00Q0PW800810PA4NP70W19461000VL8O>01<6004C03Q011H0SQ032040000402C00@0048000Q8018706P@8@0400@6q00NP0A80400m7R002<H860206B6108008Pfm13410Q11P3040m00<000e10P9<2T1@800S800R0eLP004HH040000m30P900APQ?cT<9041007160V01@00011Q@8<266B0007H40281HPe008Q08q0000002200CT1<s000041@002>@41@20200e300m7?L2@00144P30>@0P1082Q0H0010P04000240mf102040P302q1808S0000e900m7<e3q1014<f70N00P3002P3H0P110Q8074R00mQ1340<00306P1P8<000gQ01B2R0HP3m1m3<6e?0t00038@60Lq0R00<61e47610q10te07P0Q020360H000g11BR120mW78Qf9H40?Pt1L01HmL0P4O600H02@01800QAm00g401f0324>1H00@R36RW100e1q10Pff<080L0801A8e3003000e000P1@0P13400<002307P0964200V?<0Te1@@0PC0PSP740H@0803e0PH0e30001140e1Q1P0>484824070h0YA640000@<00m10100380WP703HP0<0S02PP4021e10g80010C0000q0@280L<Q183?0e3s0PC00mC0P40000sQ<P3I418m000P001P1P10>10200e1000@0g0080<0726P1e3PS1S01PO00?H002qT803@430<000@40q030000B0?01P106000R00@040H660>V704?V0C0O00s0040H088R@4L@080B0<0m33600020020P10007001@@060P<214000060028h<0T44D000@@608800e@XQ@2mt11eP040020T00006Q00HH0>1410300ef100004S7007q3000@@<70000010R00q<P1e1f801016P0010R10>000246420PQ1<04>16P7007@R0800P8<040P07HVQ0N8@08730@P010eQh1023@800002TH000108e<m3<P083>0T0@00010001f00P0001@000660H0ghPP1SQ023816P8100HP0010804e7T00P4TPH0S16830P92Q0041001P000000404HP1062I03826s1003H@200A800e7410680mHe3Am5770A6PA0420P1T0780PI604@@00>8e07048BB0P7eH000S<68m?438600e00300601220Pe007841gP?@HPC<@<0C8<<00000m10L0P70P0P@4B6@0>0>8810e00000<00HT0n0QP78<12PCe10S<Pq96P0<C84PA0S0e40300C0A0P1P4<0>8008R0400H8000H2s0R@>s823X3e182?0t1620<s@>0@0V138<03<A0g040P<<0>800eW02H0PA0P400P1>I@sA>283P3@0<091;40L>1<L0463104Q7S18qQ3PP@80NB0@0s01e70Aee800030@@<3H0030200H010100e128T043310408030mhPm0000t3300010P3600SI0@0C@B4860@eQH400m?02000P02A428000061@P70@<P110@0<260802P00T00Vt7mmIm70@>0e@en400mO87P0040T10Le000200@0nH08@0R01O00H0<000704002t3<n00100O0eO@L00PefM20PQ30010mP800000H4e1P820232g0T@488P0700000<08e020@0m0RtLHP0P31?020C2003RH0N000S0q401H0T0238P1qf40H@0678800800P0>2n0P96Bm@4PP310040H0<PI2@@T00PW8s?8R80m0T30P0sL>0e1080<98PHP300>>070O30m047fPQP3m000sPe30e410P4@96>V8<@044030tHL0Q3@003N643P30060020<2PP009PP1078800B0P00e3300H010>00m@010038W0e133P0034300e00310404HV03m000f307<8H008008@020000300008041P?0<040P824<A040102091116028CP0mf000@0686811N0PH@00000e100@490g00O0H0170040e0040P0>001007@100e0eA60HPH6@682L00eme100000080H400P80f1800800L0PP0<0<0N0B1003P11P0PP0000eU1Q9H>m0eQQ17000000HHP000Pe0PT840@062PPe080<047s10<R03001000000e314f078083006000080VP1000@00P8160eeI0PHRPH0H04>m12763000000AP120108e020012000000001402020H0041040VAP0e1P08009>0e00130080@P020132Pmf8020P72P0000002000P040@004300@630103019030s0R00030PO0@000806L2fe0870P9PRI100000210PQ000@04700L82010002NPO0s0002042m10P0m0L22T3gH0qH0P1H6I200000800Re180mP9702H04620010<1s0V000600601000eS80300480@0<P00<@00000PAP3N@004m0m71780021W0h040<06P11>3067106PP10010P400008012@010000PCB67@802e9X16I0002Q710148<0>@078202q304P01080P1>06040030P0H00000N800P0>0e011<e1h40@410>3@00q0P<@00287<0P0e0@002L08H<h32000000000q80P0110P02gL@TS70000192008m0t0e04084H8P0qP1200@H@<<SC0008H00000q1f2000eP10qq8m7>e100116400P1P0m010@8Q@0@0e04800@g?m3P1000m1000081;600@mQ10sP0mHq02000B08800300m010P8200I0e8L000@07m7010000200000000080@P10600TPP14P10600P3000A81B0080P020eA<000P06g70000H040000@P@0880@0A2040411880004010V0@gV0400080P00P110PT10000>002Qe000000@@008@0S4@<00m830<A0008<300<@00@H0H0>290003P0P0N0000@00e0P1e0000R0T000069e400eeS88e400002000040n10@89S1P100010A@0<000@480T3B1000P1<3000>8@03P00W0@H0000000@00H0Q08SL0P00300000h0P0PH0eL00e320000H2060e422000P10R0P8819@00000Sm0000gO2P0>R4e@82R3036m8e030PW3100P0g063P032P@0Te02908e11P00P1031000@@0700<67m@@0TP<00He@0000m1?00P0Le790004R12qP33><0Ph1P0I01830f00m300804204e@04Pm00H0040<000L00P00e41000LP30PP70>L00?2P0<00e30R10n700e040000008nQ10e0018<e0@X00T00m03000N0700P70IP3?402100Pe70460Q70Ph94T080000471H000006@6Hm10N89400020C07e0P?2A0tW00010000>0L600000m86tH@44000<C00044P7H48k1008H00H00mP0<s1280C<>3900A04000B0400P1Ae04LP00000mXq380020<m4?0000@e0H000kP10s1200hL>23060800@0s108001Pe@000000PeP181320000m0W1402P304<00PQ0001704SO@20QI000PI4430P0202CH2001000Q0310360480s1014@40300000TWHP0P70<2q0?0R1004QWm41008200NmS0W58m34QT10W700Q<87016e00N<0260870P0011D6m0L0T1<28h5Q<P02H000N0S0284PS8003g4<0P1H0>0080006>0R000>1T00010q00P0L0<20T81me0201<030300000T1882P0m001P@N00e000608000246g1@B00q400110>000e1fP160RO00e38000001mH4P1m00g3H0H00000V0<00<90q040>P@08@<20eO008P0R01842330m00000882sfeh1f00R3800000H007806018408040e00m8H2R?10I@020318038mP000038N0f0P90Q3q008006008106@2g0A<708040<0001@0T90He@03330I400q104P0PC<0e040P0Pm00028C068@0000S9A<0P114048106C00@04eQ0e460W300P100400S06e90000081P13e00482@PQ0P12006R14068f10n@00@6011m04003m1130P9e833VPO00H0080013eP0010m7R1e3V0000080<AB20ee400<000m98H01A03707@e0010QO00s00@030Ph10016<7P@P7>6000e9Pe0002@08<08020e110@030T?10@P00@04n40@48Q33@8S4001100P023000P0430Q00P1L00220260e3420020P600qPP0e08P0800eS34P<20161000Q06200H4342<003706e02000@0P08640200401mPf100000<2Pf0380@28@0I02eP0400R742<0NB006@0PL000008000700080<PA@01Q104<004Pf000012mP1e00001<@44202m4q340>P10P07@00P?000020@0qhhA01010<8q00eh100P1P@01R10000mP4800487q74040e011g004000R00<0B0PAsQ010R3B0N08P30P0Q3P@47093100m17A40m86470000e324S900000R0880A<01e30010PS@4m0070Q127RQ4?0A230Ag?41?0mI>0004000O0X7@20000P0N001@800300?@03f0000?P7349S190320400P702004@s00040W?g008P300e049T3P1Ph800004e03R1000940Rm0R1@0004072P188000@TP00<84@R300PC@0014m030m0SA0@P00mW3P1400A606n040f0P0<07?00g10Q1m0010P28P6T0000H08040060890f1PT98mhIef480P918n04P1@01H2?m00200P1014e000800HH@00e<0@<0@<000@P3PP9qnPf@R812010008<<30471<9P106020A0<40184800@LH00P?0eP0@80@2@0Pe1@s9P0NT00100000@L8N0q01000W1B<80PAH820>0004eL08AP90e11@@0P1P80H0@@000mT1010800@e80V000800280P300R0AHN8H00PPP70PC00206@e00V10Q@@0e000P@610200@0Q08040206m13006320P0Re3HeC0O1Q700A406400P304Q03fPPpS0e0@<00602H00002003448070@3000006Q3qe3H>213L01m0q<01P204R10@001RfP0mL04<10H80026P024000NPA2e06003Q7032@8233N01P0e020200920P0000PfQAmH0>mQQP@H07<0108000e0340A000Sn702020P72?@e00P0600P81400Q008P0@2PP01H2f30007<0318020000<400076<782@>0@0P?0e0ePP10009@q406R09P00T0610H0P3P0q100>2H020000L400e960800B0800P@080Pe0008000m920P1>P00T1<@00003R14300B20020403g7PH2e30@0@q0<P0P00800n004P1000100PO>P@04Qq@00m1W00006020040@40W370P3e18CL0e1N4K0P0H0121L<030422ThQ<1PH00AN00003B000PP000000P4e114101e10Qm8PQh3n1P<q170POm0R002sWOR000AH0@4440022800000T080@P0P01>P80003Pf@PQQS134H40200C80H0016POP10000004401622448000q3@6@00P00NH020e7eQA010R32Lm000B@R0040007e8413000080881e7240004@80@L02e3T8PD@28H21100300C2qH824q0P0P280800081001@000f<00?600PH6q90mL03P3610Q03@002001<40R34@04HmP00300080R00@003@00Pf822e1PmA@6qC00R416222030600@0003H0263700000000703@<0403@0eTC000P820P04O@0<W1600114002730200e003Be0h71>000@0100003h00>f?00P0tq00P820108N04q302001240432@0208e00B04Pn3AH0070014001340Pt3sW0P3Vh00T160BPAs<><20PP1300@614P70P0Pf00P00f3fA06L0010080T000914VCH46QI80060PTftH204@000100871<46P002S00@04R0B00<m0P300@0P80000043HP?Q0000<0P71gA022800e01e<228N<PP04R00@P0R060q080e9@831e0@0001860Pt10008HT003P@013000P0CP<2@8BP=0@HR80@P0P17@m008e0me9000e01018<2PP08008HP905Pm006401P0A0202<PP90@e700040P0@P100@8@010640e0B000N00000008qPA08810@2<0040@@00<<PP1P0@2@P44080000080<n000@0510PHP0n00002L0@TQ1008288040060Bm498@P02T0@0P0404001<00000>000h>?840931PQ9A06t1041002@N>8P000T0meHH00@04qtP41100@0P0e00@000000140<6312001t?@0e1000006@NH0@001m1e31T00004sQ7N0PnW0608P000000800f40N07@4043V101P000H02L000C00A@m1P0241L0T4h1<400QE0L2@P0000m1?<Ph704000H06I40020070080H402mP0Be01P06<1V9V0Q3m000170e?0200@6sQC2RfQ104080001804N0030010801?e11>P00P16804A210RH0@0060P72<1PQ?Wh32P@P30q10P0P3008L0010030101BP3Q?T8000<008g300P80e0mt4P144000h712008P1P460e70420m00e140Q320@240e105080<408g300080P<Ph7q1<1P00P<0000001@001P10800@TQS10H03208100g10601808@2P4@084S0m017TCN0400Pm0000002C00000P1000<1620H041P908PPS0<8C02170PH08L4030?107ON0802@PmQ@B60VW0>06<020P1mI>40e<0@070q1PQ1T<>01004He000<0V0V3P9VI0012@401efn9431A00<000@40@L07PH0R021m1eP17C6P10006P101<0<307Pe4A000008100P0C030Q00900P@8008070f01@00m3@01>P4P30116PS81N68003mP<C0@000e0@00000S010P000P00060P?4SQ1900e?4830P80Q8>0>0t@2H>@0230Ph7<N@00e0P00004eQ00Q000000062024RP0>00eO40200H010L0P0N@T0B@0400eQ7LsX00e148000@260<6004000H<3000000H48qq<B00000@4<004Nm0320P00<t1>s8804P3000800>4PH80P00@@NL0040481e89e06B0002@008>01Tm1024e3@mt30q0<800300L000H4ef90104m3T401400N201@P10R0AN2fe0@6000I00B0H02Pq?08@8800Se120PQe000B<2P00146P13P1>4<0eQ<0T3o74RhSP7@20N0ANP@@60mL00s8@48WSn1001@0200H0H800<<eS0mQ?8@0@PPQ40m40PQq10mI2>P2@0ee181H00q@0H83WQ180000N00e0CT80<mQ70eh3P0@200010000P0020@@4<2TP<e10<0H00mP10@362110040600e1349@80291P1002P74002m3P8P10400P8H0eS0m3e88204P1R000001080?07@0eA48@0@6010V03000?4P@0m10@0<0T04P0@02P1e?40820443P00e0030h1@03P0<C80@8P9T3020210070e10m1000HP3T7gAPP1P0P@000038004P00@0@Ph1P834H>6H0004e8TA04>0PP30H00P10T0P40mSh30P1P0P0080060006400@000s10934HL0e002LP1PhT7OP0131N@20f40700PmSS72032A0000002000>41OB640P2<?2>440g30LmT30Mg?Qe06V1t@00P98L010e7R;20@2S3@0e@00000203O20L404@B00042q1H0eO00H0m1Q10s173400QfH008PM02400001H0VS006ee300000840400P0003P040@N00H0e3RW0g920@0123H4e8P040440000@0f2N@6PQ74P00Q180;10e50P0004e@40@NPeCLV31B00PP104H80<01D@400000C6Q0F000180R18A08002P0=040040@0400qPQQ0P30000e300@L@0H0?QP081m0PI80@6000000h3e@000B0006@406000040PLH011e4e0@qe400P6e0e3eQP0e1eI2P@0@P020P00P700@01PP0040048101P000H00012Pn1P<QmL240@PQ70g11P01120C0e036QQ10a6004QW0e<X808702400Q08e00mA40S0130m7@>02qQ40423P000484Le1223160K888407H02mI0982N428@R@P7T@P442e330P7L400q1880P4400<<00Le0007240S000002H40nAP104e86H0400903P00Pf060048010s1m100H000<008XP000J20000200H2H003P0020P16AP008084e10eQ00420000@00020A@0H8<000001@@g70004CHP00V0W3P00?0P10@H00000HP01P100000630P0000<S00@2NP12001O0gt0@013eP1000660A8830R0P0<0001@00NT39200023811<00s01000R00L000A4mQ1B093003000808S40s00210H01000@0Ne80400@R3e01I01<0006400P480m14e014P2600N04080TW00T000P0A00e00me3R@0420P30@06eT1800POs0Te0000R0e010e0608V188600t920T100tC61e100Q06f0610630@0Ne41H0ePt114S9030P1e030P060@69Hm700eC20q704m3S1e1P7209qW71087mS0me810ee0T10>WA0?006q1>4P10Ph7eH003PP026q700@0R1010401f0Q<38e?nS0@08e00@9028gtf0?04<H0L4e3P0t40H0000Q042e?00C0P00060PSQ10H6@@0e3@088H03060@HP9Q8NeLL@0P0e901t0000000t0m0PW03m8Q810@0n0036I4200g010L8H0204PPT01PH4stXS010>106Q0003q0HJ0040792eQ3100003007060000gP40POm0400210010m0TO01100218<14P72T10@00805L23010002800@t040048R0080Q81100100828f80@8010029ee1L000060e000P8H4301000B4023P300040411030?11mf100L00RA0P0010264g0060000T09f0C880<00314P3020308P100@0PWe70?01me387400Ph9P102<030e004000001<P3B040>0;16HT106P31@P3ePPSe766q90PPH00<080P?A81@40P300940008021001200400e0<P4e0?P700P1P00Se304N0@@0I0188H802R10A00046208006@068010602003e0008@1RQ004e1hI000000I00e0W0Q9@mA04T30h00<0470m006P80H00@400046e000PH22W008S0S16P000Pf000f3W1N00h70800e40H0e?10038080H00@4000<qP00q0080010A6P31<m100TS320@243400J60000P868eP<300t1NL08@e0<10P?8W@0m00100R024f3e0s1g0N1QH0@003420B<0022PQ7<qQ8C4440qH28@P3<e1PO800<1e1000V@0410R00AP3B00e00007<T0C8A0T<e43HP0820800e10@e0<HJ00sI0P<3P30L<H0003m700e07022f3@20?Hm1H8e@0@e07H000VH@002200m?0eA00Pf3042T308H@0P01m<e000>40<e9ef86mm30Le90PA8?0410HRe1024m18?0B0000eM20243000@0P00P@P000400@RfSQH0e910Bg100@8?0R3600e1004L>8B4<0080PI@83090000P00@0000HP08e00SWQT001000e304006027400P1qP<@<@Pq<00m009qf3000200008e0P08em1e0101t14P3@000P1P<022m1108042mT30421eL00eH<6>S70@@0120P0R7e4@PH0202@000<0<e00<2007061e111<H<8000P0001H00Pf44>VOV0m0T1P0020Q0e0H06<D800400HP0204003P10210210H@080L0004HP1PQ0080N<3P301000203006@0080@81210H41200qP3P10>m02100P0m1N67HH8004P0000<0>46020020e702L@e080P0N040q?2201Lm7R3B2mP1R1000Q9T?2@H0@0<@000g<222L4<030e3300mT@0<20000808?04004TCmht3V002R10P1@0300@B@0?000BBNP3PL<00Q0B80S0P31080<100H0084P104031QD02007TP0P3P120P0N00O000020P10e<00P00@0I000188PHq00803@<0?080220000RT9Pe3020740e3s00s410040V101L00P<0P8@08070H0@810006P406200600P0TPCe3@600620C0>q?2L83800000@V0001804900<000m0@0000020706000H0HP0V03e4H004?00t1<qO0<80P00e00@q3400804L<04@1480020H0<00?06001eI04040600<00R30Pt1@<O0?@003TC0@RH680@H81@L00P1T0H020mA<0q?<63e0PT080<1400>00410Pt110q0>0000PC0q3Hq@e0H@P1mf9P0X0@04RH2H0m?8<2m0P0800nT000<e0400Rh000P7>P00@0S4H0@T3q0@@P7PqL000924qQO4e0PC88T@m18H00f81100e06@00R@@V15Nq181<0300007H@RmPI2mH003N00L0W0P06PI0H206HP<4f12000P@0@<0T@0q38sm3P7<001040q@00P100HPTq7>00L031VH>Pn3AP0<007Vf58e104000<PmH0H00s8603H@03e0P000@0B0020eqn?20qP3970Oe0<g00L2044h00830<000Hsn80@00s9400P807e1000Pe40003<0HP4P0s06e?0s00@R40N8P00n00<R0e<00e?T02002qI48P3009s300@0P78T00L0@000020L0?0g100P8@L0Pn8e@10P1PO60e?004404e178eP10AeO80@800H010@He011002q80<0007PIPH0PLNg810000200O08P0004P38LmP30PPq980@00L0100H0360040TA0@0018P10f080qt0B000000P<0qn9P0<07e?m130PWmL88RP0<00HPA06<0040030R3<te010hS<0ep0@000P00H8PLF>22803e807T@4q08@@0P1000@Hg0qL0e<000403q7A82nA2H0Se00800g86H@TH0000@P3m@268@<000Ph00A0@0000008PP@020>00<2@0N>10P37e07e1828<@0se000P0e42e?>0He1006PQ01004040000001000>404PP064R0032m03P0<2H8@6Le06i01@82L>>1LP7q1BeHP100<@0f02@0<08000m@4TPQ706P072m0SP0N2e9e?8q0se032H1<@6PH0I03PH@43008e1<00P1@00S@0PS4OH2>040e4Qe06m0e0PO@H0N0qQP32H07P4eI0@0R4@@0V1X0R1800P30006@031Q7L0Lq00m0QP20H2P0PAHe1B0q1022I0768P1>240?H8000@0V0@009302@<P011f7mP0q34e0@P0000P041803R0<780T<2>38039780L<801P00P0e1032H8e04RQhC9003NR000@e0200000380HP1020Pq0@>384<02@20<001P1F20R111Pe0P1000TC0007L40<0P0C400<PP800eP10230s1P9VL<H@2070H00200H00P0614PC00P00432NPL@40I0@2300T8000000f00R10T000kI>mP7>>0<e008@000QH>000?4e0@00V9s0H080ePH@0010808@042e00P1040@0T0@T07NB03@00100002A080020P1e41sAmHm000P7LP000880qLq37g0Q@hP?0e0000010HPP0@00@T0200e08042006s<1W3eHPf7P01<P0g14@0sH80st100Rm<0Ph183010@P10h00<40P04m3?80P90mtne32PI4t7P100P@HN41Hqm00e<1@0Tm00PtAP701e30013080800H8m7OBP012etf004PA0L8Q1202C0T11<4eCHP80@00H00PnS0?4394>b130g0P?@P106<3m110Pt00P0s30He13B07f001S<60@N0H2000403mQ318s<400X130P141P0100808110Th0009g00P00<04g13000@600@4030@44L6m0310LH08100020P80P00008@8622TS0@0tS0m090H00R3N080P3@0P80R1X06ON10?00He0<0000020f02040P8P0@40040@0sP0N0A0H88T06IqP03R04902f09QtO0m9H8HP30NH8m034e940g3010QP00000H4s00N0gq8:Le068m08T1J8eP1g0?Pt72gA00NP70V40H008eC40000088091000@HR8000073@qP0<0m10P1@0g00P1Iet113270sP?0400q00PL2<24000@08P1404P@080020620mP040m3@0000?100?e1Q1040<0B010811H0B0H4<08@H00CH014000e088404660eP00083I0eQ0?6H03270C204802000012@0L8e<@00eH00<q?P<028eTHP008360010030Pq4eP7><100660301N80W00P3B0g04809000gP5B8H80Q040P0<0000203001P0@Pm?HP7Nm100>0eT06>?1Q0e0020P00L0H660?10R00000800P88010040>H@1000Pn9003nf0BH@0S070?q100P3020PP0m084@004000R0H000P108TH860240nA0060>A0001100?0060s0H830009200QP1n88817000@0P30400P3P<0e0?0640m100W08RPP01000808<0<308gH001000009g000001800000460004000P36P3;0P10<V00V30@008@0H@L0<204P100340H000P000000@6001P00010000e1364022310H400s30He00P103N6L0000?5046Pm<@0T1<003004000m0000PQP0T131>004033H000VS11@004108L6m80900P004P1NR3P344Q1PW0@68N04004W300e10NP<<P3;N0834RW7HH0830@<4e1298B008801P3?1000R0121H61N<<0044710P12W1ONP304006<T97000m1e1>0P3R0040PQ10B00n100000002801LH0P08831003s70cI0120004>P1V020s1R1<0Q0004H0Q010eSP@000P000448000P0P4e802@0Oc?0>A0QC84P030AP120V3P@82IP0828P@00ePAP0e060e04L000000P18P004g0K>t1<10SPH8W100PP30100em0<0P1H00eHP0H0100P?H20@0@0P0@00W0P11@a?3B8?3m1PS0me<7002010200ee0@0P1P00q@07A000<000100P00@0P0070010@B<>Be10H2P10PS8R046<e000PeP1PAPf0A0m10eC<m0@0020P04000<VHe3002HC28>>e10H0T0@0R10068Lg10@POP37AP38S0H000>mQ100P>0014<Ne@<08000<0T10N2P02m0m0P0T10@>0Lq38PQO0S?BT3H400000<@03008<@0340m00<0<P11H0eQ0e3600H0P0SC00@0I0@mt400I02<2q30807020>@0288<40043010060LP400000S11404Lm01Vt0@q0040eQ700A0400m708R?60090<40@<4A><2030040<4000T14P100T4Hm00ih3mHH002R1?00h0m00@s000260P14202@H01L>40BP0808400601<P700m88>00P0RtA4H0PS3?42S9e0@@4@e@00PP3000>0P91HL00PP8H8>400W938P300m90>0HT00?S48@0V304RTO08ee40e1P1e08004N00fA8q004Q0L86080SAL80302fO000QeQ0?26400q300WmO0ThS?8e12200@6C6s022P?m08000q721<0RCHL0WL0h700P3PWf?24020qS08tft04tWtHe14L4Pf?s7qO220OeIH008q72f?0R3mq7st0R704R";
const cacaCabe = (p)=>{
    const i = p[0] * 384 + p[1], c = RELEVO.charCodeAt(Math.floor(i / 6));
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
let cacaOcupacao;
function cacaAperto(p, raio, limite = 0) {
    let n = 0;
    const cache = cacaOcupacao ??= new Uint8Array(size * size);
    for(let x = -raio; x <= raio; x++)for(let y = -raio; y <= raio; y++){
        const u = p[0] + x, v = p[1] + y;
        if (!(x || y) || u < 0 || v < 0 || u >= size || v >= size) continue;
        const i = u * size + v;
        if (!cache[i]) cache[i] = tile([
            u,
            v
        ]).k === 7 ? 1 : 2;
        if (cache[i] === 2 && ++n > limite) return true;
    }
    return false;
}
const cacaPertoDeCidade = (w, p, folga = CACA.folgaCidade)=>governors(w).some((b)=>Math.abs(b.base[0] - p[0]) <= folga && Math.abs(b.base[1] - p[1]) <= folga);
const cacaDesloc = (cx, cy)=>mix(cx, cy, 9) % CACA.cicloMs;
const LOCAL = CACA.local;
const cacaForca = (n)=>Math.max(3 + 2 * n, CACA.forca[0] * n ** CACA.forca[1]) * (1 + CACA.cauda[1] * Math.max(0, n - CACA.cauda[0]));
const CACA_FORCAS = Array.from({
    length: MAX_LEVEL
}, (_, i)=>cacaForca(i + 1));
function cacaNivelDe(forca) {
    let n = 1;
    while(n < MAX_LEVEL && CACA_FORCAS[n] * CACA_FORCAS[n - 1] < forca * forca)n++;
    return n;
}
function forcaDeMarcha(b) {
    const kit = combatKit(b), tropa = militaryLedger(b).map((x)=>x.home + x.away + x.hurt), total = sum(tropa);
    if (!total) return 0;
    const ataque = 1 + attackSkill(b), cabe = Math.min(total, marchSize(b));
    return tropa.reduce((n, v, u)=>v ? n + v * CACA.pesoClasse[u] * Math.sqrt(kitPower(kit, u, 0) * ataque * kitPower(kit, u, 2) * (10 + stats[u][1] * kitPower(kit, u, 1)) / (10 + stats[u][1])) : n, 0) / total * cabe;
}
const patamarForca = (n)=>CACA.forca[0] * n ** CACA.forca[1];
const patamarDe = (b)=>Math.min(LOCAL.patamarMaximo, Math.max(1, Math.round((forcaDeMarcha(b) / CACA.forca[0]) ** (1 / CACA.forca[1])), Math.round(b.levels[0] * LOCAL.pisoCastelo)));
function retratoReino(w, t = w.t) {
    const c = w.cacadas ??= {}, l = c.retratos ??= [], antes = l.at(-1)?.l;
    const atual = governors(w).map((b, i)=>{
        const hora = b.t;
        b.t = t;
        const n = patamarDe(b), v = antes?.[i];
        b.t = hora;
        const gente = +(i === 0 || !!b.human), fica = (patamar, desde)=>[
                b.base[0],
                b.base[1],
                patamar,
                b.levels[0],
                desde,
                gente
            ];
        return !v || n >= v[2] ? fica(n, t) : t - v[4] >= LOCAL.memoriaMs ? fica(v[2] - 1, t) : fica(v[2], v[4]);
    });
    if (l.length && l.at(-1).t === t) l[l.length - 1] = {
        t,
        l: atual
    };
    else l.push({
        t,
        l: atual
    });
    while(l.length > 1 && l[1].t <= t - CACA.cicloMs)l.shift();
}
const retratoProximo = (w)=>{
    const u = w.cacadas?.retratos?.at(-1);
    if (!u) return w.t;
    const passo = Math.max(LOCAL.retratoMs, catchUpStep(u.t - (presentAt || u.t)));
    return (Math.floor(u.t / passo) + 1) * passo;
};
function retratoEm(w, t) {
    const l = w.cacadas?.retratos;
    if (!l?.length) return null;
    let r = l[0];
    for (const x of l)if (x.t <= t) r = x;
    return r;
}
const cacaQual = (partes, h)=>{
    let x = h % 100;
    for(let i = 0; i < partes.length; i++){
        x -= partes[i];
        if (x < 0) return i;
    }
    return partes.length - 1;
};
function cacaPorte(p, vaga, x, retrato) {
    const invasao = vaga === CACA.vagas, ids = invasao ? CACA_COVIS : CACA_COMUNS, [perto, alcance] = LOCAL.raio, h = (n)=>mix(x, n);
    let viz = [], menor = Infinity;
    for (const c of retrato?.l || []){
        const d = Math.hypot(c[0] - p[0], c[1] - p[1]);
        if (d < alcance) {
            viz.push([
                d,
                c[2],
                c[3],
                c[5]
            ]);
            if (d < menor) menor = d;
        }
    }
    if (viz.length && h(1) % 1000 >= 1000 * LOCAL.soltas * (menor / alcance) ** 2) {
        const gente = viz.filter((v)=>v[3]), ia = viz.filter((v)=>!v[3]);
        if (gente.length && ia.length) viz = h(8) % 100 < LOCAL.parteIA ? ia : gente;
        const pesos = viz.map(([d])=>Math.max(1, Math.round(1000 * (1 - d / alcance) ** 2)));
        let s = h(2) % sum(pesos), i = 0;
        while(s >= pesos[i])s -= pesos[i++];
        const [, patamar, castelo] = viz[i], faixa = cacaQual(vaga === 0 && menor <= perto ? LOCAL.partes.garantida : LOCAL.partes.comum, h(3)), [lo, hi] = LOCAL.dificuldade[faixa];
        const teto = faixa > 2 ? Infinity : cacaForca(Math.max(CACA.castelo, castelo) + CACA.nivelAcima), alvo = Math.min(teto, patamarForca(patamar) * (lo + (hi - lo) * (h(4) % 1000) / 1000));
        const l = ids.map((e)=>{
            const f = cacaEspecie(e), n = cacaNivelDe(alvo / f.vulto);
            return {
                e,
                n,
                f,
                fora: Math.max(0, f.niveis[0] - n, n - f.niveis[1])
            };
        }), cabe = (y)=>faixa > 1 || y.f.castelo <= Math.max(CACA.castelo, castelo);
        const bons = l.filter((y)=>!y.fora && cabe(y)), escolha = bons.length ? bons : [
            l.filter(cabe).sort((a, b)=>a.fora - b.fora)[0] || l[0]
        ];
        let k = h(5) % escolha.reduce((t, y)=>t + y.f.peso, 0), j = 0;
        while(k >= escolha[j].f.peso)k -= escolha[j++].f.peso;
        const y = escolha[j];
        return {
            e: y.e,
            n: Math.max(y.f.niveis[0], Math.min(y.f.niveis[1], y.n))
        };
    }
    const [lo, hi, curva] = LOCAL.livre, n = lo + Math.min(hi - lo, Math.floor((hi - lo + 1) * (h(6) % 1000 / 1000) ** curva));
    return {
        e: cacaSorte(ids, n, h(7)),
        n
    };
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
const cacaPortes = new WeakMap();
function cacaCasa(cx, cy, vaga, epoca, g) {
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
        if (cacaTerreno(p)) r = {
            k,
            p,
            x: mix(h, p[0], p[1])
        };
    }
    if (cacaMemo.size > 24000) cacaMemo.clear();
    cacaMemo.set(k, r);
    return r;
}
const RETRATO_VAZIO = {
    t: 0,
    l: []
};
function cacaNasce(w, cx, cy, vaga, epoca, g, quando) {
    const c = cacaCasa(cx, cy, vaga, epoca, g);
    if (!c) return null;
    const retrato = retratoEm(w, quando) || RETRATO_VAZIO;
    let m = cacaPortes.get(retrato.l);
    if (!m) cacaPortes.set(retrato.l, m = new Map());
    let r = m.get(c.k);
    if (!r) m.set(c.k, r = {
        p: c.p,
        ...cacaPorte(c.p, vaga, c.x, retrato)
    });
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
    let epoca, fim, nasce;
    if (vaga === CACA.vagas) {
        const v = invasaoInfo(t);
        if (!v.ativa) return null;
        const c = Math.floor((t - v.inicio) / CACA.invasao.cicloMs);
        epoca = v.semana * 100 + c;
        nasce = v.inicio + c * CACA.invasao.cicloMs;
        fim = Math.min(v.fim, nasce + CACA.invasao.cicloMs);
    } else {
        const d = cacaDesloc(cx, cy);
        epoca = Math.floor((t + d) / CACA.cicloMs);
        nasce = epoca * CACA.cicloMs - d;
        fim = nasce + CACA.cicloMs;
    }
    const chave = cx + '.' + cy + '.' + vaga, rec = w.cacadas?.vagas?.[chave], vale = rec && rec.e === epoca;
    if (vale && rec.ate > t) return null;
    const g = vale ? rec.g : 0, b = cacaNasce(w, cx, cy, vaga, epoca, g, vale ? Math.max(nasce, rec.ate) : nasce);
    if (!b || cacaPertoDeCidade(w, b.p) || torreEm(w, b.p) || (w.cacadas?.chefes || []).some((c)=>Math.abs(c.p[0] - b.p[0]) <= 2 && Math.abs(c.p[1] - b.p[1]) <= 2)) return null;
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
    const x = cacaFrente(w, m, extra.grupos || 1), bonus = attackSkill(s, j) + cacaGrau(s, m.e) * CACA.saber.ataque + (extra.bonus || 0) + estudo(s, 'criatura');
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
function forcaPedida(s, prova) {
    const t = sum(s.army), mistura = t ? s.army.map((v)=>v / t) : [
        .6,
        .4,
        0,
        0
    ], tropa = (n)=>{
        const a = mistura.map((f)=>Math.floor(n * f));
        a[mistura.indexOf(Math.max(...mistura))] += n - sum(a);
        return a;
    };
    const serve = (n)=>{
        const r = prova(tropa(n));
        return r.win && r.perdas <= .2;
    };
    let alto = 8;
    while(!serve(alto)){
        alto *= 2;
        if (alto > 4e6) return 0;
    }
    let baixo = Math.floor(alto / 2);
    if (alto === 8) baixo = 0;
    while(alto - baixo > Math.max(1, alto * .01)){
        const m = Math.floor((alto + baixo) / 2);
        serve(m) ? alto = m : baixo = m;
    }
    return alto;
}
const cacaRecomendado = (w, s, m)=>forcaPedida(s, (a)=>{
        const x = cacaPrevia(w, s, m, a);
        return {
            win: x.r.win,
            perdas: x.perdas
        };
    });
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
        ])for(let k = 0; k < formations.length; k++){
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
        f: patamarDe(s),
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
        recursos: cacaRecursos(m.n, f.vigor, (f.encontro ? CACA.chefe.recursos : farta ? CACA.fartura.fator : 1) * (1 + estudo(s, 'despojo'))),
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
    const ms = voltaDe(j), f = cacaEspecie(j.alvo.e);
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
            ate: vagas[m.chave]?.e === m.epoca ? vagas[m.chave].ate : 0,
            v: l.r.enemy.slice()
        };
        cacaConta(s, j, false);
    }
    cacaVolta(s, j, ms);
    report(s, j, l.r.win ? f.covil ? 'Covil destruído' : 'Caçada vitoriosa' : 'Caçada malsucedida');
}
function cacaLimpa(w) {
    const ultimo = w.cacadas?.retratos?.at(-1), agora = Math.floor(w.t / LOCAL.retratoMs) * LOCAL.retratoMs;
    if (ultimo && ultimo.t < agora) retratoReino(w, agora);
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
function chefeSino(w, limite, reabrir = 0) {
    let n = retratoProximo(w);
    for (const c of w.cacadas?.chefes || [])n = Math.min(n, c.vai);
    if (w.t < reabrir) return Math.max(w.t, Math.min(n, reabrir));
    for (const e of CACA_CHEFES){
        const agora = chefeCiclo(e, w.t), marca = w.cacadas?.marca?.[e];
        n = Math.min(n, marca === undefined || marca < agora ? w.t : chefeInicio(e, agora + 1));
    }
    return n <= limite ? Math.max(n, w.t) : Infinity;
}
function chefesAtualiza(w, t, reabrir = 0) {
    const c = w.cacadas ??= {};
    c.chefes ??= [];
    c.marca ??= {};
    c.historico ??= [];
    if (retratoProximo(w) <= t) retratoReino(w, t);
    for (const x of c.chefes.filter((x)=>x.vai <= t))chefeEncerra(w, x, false, t);
    if (t < reabrir) return;
    for (const e of CACA_CHEFES){
        const ciclo = chefeCiclo(e, t);
        if (c.marca[e] !== undefined && c.marca[e] >= ciclo) continue;
        c.marca[e] = ciclo;
        const f = cacaEspecie(e), vai = chefeInicio(e, ciclo) + f.permanenciaMs;
        if (t >= vai) continue;
        const fortes = governors(w).filter(noMapa).map((b)=>b.levels[0]).sort((a, b)=>b - a).slice(0, 3), n = Math.min(f.niveis[1], Math.round(sum(fortes) / fortes.length));
        if (!(fortes[0] >= f.castelo)) continue;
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
        if (cacaTerreno(p) && (t >= 200 || largo(p)) && !cacaPertoDeCidade(w, p, 4) && !torreEm(w, p) && !cacaAperto(p, 2, t < 20 ? 1 : t < 60 ? 3 : 24) && !(w.cacadas.chefes || []).some((c)=>distance(c.p, p) < 8)) return p;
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
        x.j.loot = cacaRecursos(c.n, f.vigor, CACA.chefe.recursos * parte * todos.length / frente * (1 + estudo(x.b, 'despojo'))).map((v)=>{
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
const cacaDesafio = (d)=>Math.max(1, Math.min(d.c + 4, d.f ? cacaNivelDe(patamarForca(d.f) * LOCAL.dificuldade[1][0]) : d.c - 2));
function cacaContratos(s) {
    if (s.levels[0] < CACA.castelo) return [];
    const d = cacaDe(s).dia, v = CACA.contratos, h = mix(d.d, Math.floor(s.start / 1000), governorSeed(s)), l = CACA_COMUNS.filter((e)=>cacaEspecie(e).castelo <= d.c && cacaEspecie(e).niveis[1] >= d.c - 6), e = l[h % l.length], q = Math.max(2, Math.round(24 / cacaEspecie(e).vigor)), nivel = cacaDesafio(d);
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
        if (lista === 'invasao' && i === CACA.invasao.metas.length - 1 && s.vip) vipPontos(s, 'evento');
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
        d.achados,
        d.f ?? 0
    ].every(nat) && rec(d.especies) && marcas(d.pagos, 4) && !!w && nat(w.w) && w.w <= periodWeek(s.t) && [
        w.c,
        w.vigor,
        w.vitorias,
        w.dano,
        w.covis
    ].every(nat) && rec(w.especies) && marcas(w.pagos, 4) && marcas(w.invasao, 3) && !!w.loja && Object.entries(w.loja).every(([k, n])=>CACA.loja.some((x)=>x.id === k && nat(n) && n <= x.semana));
}
function validCacadas(w) {
    const c = w.cacadas, nat = (n)=>Number.isSafeInteger(n) && n >= 0, mapa = (o)=>!!o && typeof o === 'object' && Object.entries(o).every(([k, n])=>+k >= 0 && +k < RULES.reino.vagas && nat(n));
    if (c === undefined) return true;
    if (!c || typeof c !== 'object') return false;
    if (c.vagas !== undefined && !(c.vagas && Object.entries(c.vagas).every(([k, r])=>/^\d+\.\d+\.[0-3]$/.test(k) && r && nat(r.e) && nat(r.g) && nat(r.ate) && (r.v === undefined || isWholeList(r.v, 4))))) return false;
    if (c.retratos !== undefined && !(Array.isArray(c.retratos) && c.retratos.length <= Math.ceil(CACA.cicloMs / LOCAL.retratoMs) + 3 && c.retratos.every((r, i)=>r && nat(r.t) && (!i || r.t > c.retratos[i - 1].t) && Array.isArray(r.l) && r.l.length <= RULES.reino.vagas && r.l.every((x)=>isWholeList(x, 6) && x[2] >= 1 && x[2] <= LOCAL.patamarMaximo)))) return false;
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
const BUSCA_CELULA = RULES.cacadas.celula;
const BUSCA_CATEGORIAS = [
    {
        id: 'monstros',
        nome: 'Monstros',
        arte: 'busca_monstros'
    },
    {
        id: 'chefes',
        nome: 'Chefes',
        arte: 'busca_chefes'
    },
    {
        id: 'covis',
        nome: 'Covis',
        arte: 'busca_covis'
    },
    {
        id: 'acampamentos',
        nome: 'Acampamentos',
        arte: 'busca_acampamentos'
    },
    {
        id: 'fortes',
        nome: 'Fortes',
        arte: 'busca_fortes'
    },
    {
        id: 'madeira',
        nome: 'Madeira',
        arte: 'hud_wood',
        k: 0
    },
    {
        id: 'comida',
        nome: 'Comida',
        arte: 'hud_food',
        k: 1
    },
    {
        id: 'pedra',
        nome: 'Pedra',
        arte: 'hud_stone',
        k: 2
    },
    {
        id: 'ferro',
        nome: 'Ferro',
        arte: 'hud_iron',
        k: 3
    },
    {
        id: 'castelos',
        nome: 'Castelos',
        arte: 'busca_reinos'
    },
    {
        id: 'marcos',
        nome: 'Marcos',
        arte: 'busca_marcos'
    }
];
const BUSCA_GRUPOS = [
    {
        id: 'criaturas',
        nome: 'Criaturas',
        arte: 'busca_monstros',
        cats: [
            'monstros',
            'covis',
            'chefes'
        ]
    },
    {
        id: 'postos',
        nome: 'Postos',
        arte: 'busca_acampamentos',
        cats: [
            'acampamentos',
            'fortes'
        ]
    },
    {
        id: 'recursos',
        nome: 'Recursos',
        arte: 'busca_recursos',
        cats: [
            'madeira',
            'comida',
            'pedra',
            'ferro'
        ]
    },
    {
        id: 'reinos',
        nome: 'Reinos',
        arte: 'busca_reinos',
        cats: [
            'castelos'
        ]
    },
    {
        id: 'marcos',
        nome: 'Marcos',
        arte: 'busca_marcos',
        cats: [
            'marcos'
        ]
    }
];
const buscaGrupo = (c)=>BUSCA_GRUPOS.find((g)=>g.cats.includes(c));
const BUSCA_PERIGO = [
    'Fácil',
    'Equilibrado',
    'Difícil',
    'Perigo extremo',
    'Fora de alcance'
];
const buscaCat = (id)=>BUSCA_CATEGORIAS.find((c)=>c.id === id);
const buscaIndice = new Map();
function pontosDaCelula(cx, cy) {
    const chave = cx * 1000 + cy;
    let l = buscaIndice.get(chave);
    if (l) return l;
    l = [];
    for(let x = cx * BUSCA_CELULA; x < Math.min(size, (cx + 1) * BUSCA_CELULA); x++)for(let y = cy * BUSCA_CELULA; y < Math.min(size, (cy + 1) * BUSCA_CELULA); y++){
        const t = tile([
            x,
            y
        ]);
        if (t.k >= 0 && t.k <= 5) l.push({
            p: [
                x,
                y
            ],
            k: t.k,
            l: t.l
        });
    }
    buscaIndice.set(chave, l);
    return l;
}
function pontosEntre(x0, y0, x1, y1) {
    const c = BUSCA_CELULA, lim = Math.ceil(size / c) - 1, out = [];
    for(let cx = Math.max(0, Math.floor(x0 / c)); cx <= Math.min(lim, Math.floor(x1 / c)); cx++)for(let cy = Math.max(0, Math.floor(y0 / c)); cy <= Math.min(lim, Math.floor(y1 / c)); cy++)for (const q of pontosDaCelula(cx, cy))if (q.p[0] >= x0 && q.p[0] <= x1 && q.p[1] >= y0 && q.p[1] <= y1) out.push(q);
    return out;
}
const BUSCA_PADRAO = {
    categoria: 'monstros',
    especie: '',
    de: 1,
    ate: MAX_LEVEL,
    dificuldade: -1,
    provincia: -1,
    raio: 0,
    livres: true,
    recomendado: false,
    ordem: 'proximidade',
    limite: 12,
    nome: ''
};
const BUSCA_ORDENS = [
    [
        'proximidade',
        'Mais perto'
    ],
    [
        'nivel',
        'Maior nível'
    ],
    [
        'dificuldade',
        'Mais fácil'
    ],
    [
        'recomendacao',
        'Recomendação'
    ]
];
function buscaFiltro(f = {}) {
    const b = {
        ...BUSCA_PADRAO
    }, num = (v, a, z, d)=>Number.isFinite(+v) && v !== null && v !== '' ? Math.max(a, Math.min(z, Math.floor(+v))) : d;
    if (!f || typeof f !== 'object') return b;
    if (buscaCat(f.categoria)) b.categoria = f.categoria;
    if (cacaEspecie(f.especie || '')) b.especie = f.especie;
    b.de = num(f.de, 1, MAX_LEVEL, 1);
    b.ate = Math.max(b.de, num(f.ate, 1, MAX_LEVEL, MAX_LEVEL));
    b.dificuldade = num(f.dificuldade, -1, 3, -1);
    b.provincia = num(f.provincia, -1, PROVINCIAS.length - 1, -1);
    b.raio = num(f.raio, 0, size, 0);
    b.limite = num(f.limite, 1, 60, 12);
    b.livres = f.livres !== false;
    b.recomendado = f.recomendado === true;
    if (BUSCA_ORDENS.some((o)=>o[0] === f.ordem)) b.ordem = f.ordem;
    if (typeof f.nome === 'string') b.nome = [
        ...f.nome
    ].slice(0, 24).join('');
    return b;
}
const buscaSimples = (t)=>String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function buscaTropa(s) {
    const teto = Math.min(sum(s.army), marchSize(s)), t = sum(s.army);
    return t ? s.army.map((v)=>Math.min(v, Math.floor(teto * v / t))) : zero();
}
const postoLuta = (w, s, p, k, a)=>fight(a, k === 5 ? fortGuard(w, p) : guard(p), attackSkill(s), k === 5 ? 5 : 0, 0, activeFormation(a, s.strategy?.formation || 0), 0, combatKit(s));
const postoRecomendado = (w, s, p, k)=>forcaPedida(s, (a)=>{
        const r = postoLuta(w, s, p, k, a);
        return {
            win: r.win,
            perdas: 1 - sum(r.left) / Math.max(1, sum(a))
        };
    });
function buscaRisco(w, s, p, k, a) {
    if (!sum(a)) return 4;
    const r = postoLuta(w, s, p, k, a), perdas = 1 - sum(r.left) / sum(a);
    return !r.win ? 3 : perdas <= .08 ? 0 : perdas <= .2 ? 1 : 2;
}
const BUSCA_FATOR = [
    .8,
    1,
    .55,
    0,
    0
];
function buscaReino(w, s, filtro = {}) {
    const f = buscaFiltro(filtro), cat = buscaCat(f.categoria), a = buscaTropa(s), passo = sum(a) ? a : [
        1,
        0,
        0,
        0
    ], l = [], ruins = new Set();
    const raioMax = f.raio || (f.ordem === 'proximidade' ? size * 2 : 60), carga = cargo(s, {
        a
    });
    const naProvincia = (p)=>f.provincia < 0 || provinciaDe(p) === f.provincia, noNivel = (n)=>n >= f.de && n <= f.ate;
    const poe = (x)=>{
        x.d = distance(x.p, s.base);
        if (x.d <= raioMax && naProvincia(x.p) && (!f.livres || x.livre)) l.push(x);
    };
    const criatura = (m)=>{
        const e = cacaEspecie(m.e), b = cacaBloqueio(s, m), grupo = e.encontro ? 'chefes' : e.covil ? 'covis' : 'monstros';
        if (grupo !== f.categoria || f.especie && m.e !== f.especie || !noNivel(m.n)) return;
        poe({
            cat: f.categoria,
            id: m.id,
            e: m.e,
            n: m.n,
            p: m.p,
            nome: cacaNome(m.e),
            alvo: m,
            livre: !b,
            motivo: b === 'CASTELO' ? 'Exige castelo ' + e.castelo : b ? 'Nível alto demais para o seu castelo' : ''
        });
    };
    const fixo = (q)=>{
        if (cat.k !== undefined) {
            if (q.k !== cat.k || !noNivel(q.l)) return;
            const o = pontoOcupado(w, q.p), estoque = nodeStock(w, q.p, s.t), meu = o && o.b === s;
            poe({
                cat: f.categoria,
                k: q.k,
                n: q.l,
                p: q.p,
                nome: tile(q.p).name,
                estoque,
                ocupado: o ? {
                    nome: meu ? 'você' : lordOf(o.b),
                    aliado: !meu && allied(s, o.b),
                    meu
                } : null,
                livre: !o && estoque > 0,
                motivo: o ? meu ? 'Sua tropa está aqui' : 'Ocupado por ' + lordOf(o.b) : estoque > 0 ? '' : 'Esgotado, em recuperação'
            });
        } else {
            if (q.k !== (f.categoria === 'fortes' ? 5 : 4) || !noNivel(q.l)) return;
            const ate = w.used?.[String(q.p)] || 0, dono = q.k === 5 ? owner(w, q.p) : null, meu = dono === s, protegido = q.k === 5 && protectedFort(w, s, q.p);
            poe({
                cat: f.categoria,
                k: q.k,
                n: q.l,
                p: q.p,
                nome: tile(q.p).name,
                livre: ate <= s.t && !protegido && !meu,
                motivo: meu ? 'Já é seu' : protegido ? 'Protegido no momento' : ate > s.t ? 'Volta em ' + Math.ceil((ate - s.t) / 60000) + ' min' : ''
            });
        }
    };
    if ([
        'monstros',
        'covis',
        'acampamentos',
        'fortes'
    ].includes(f.categoria) || cat.k !== undefined) {
        const c = BUSCA_CELULA, lim = Math.ceil(size / c) - 1, x0 = Math.floor(s.base[0] / c), y0 = Math.floor(s.base[1] / c), bicho = [
            'monstros',
            'covis'
        ].includes(f.categoria);
        const custoso = f.dificuldade >= 0 || f.recomendado, quer = custoso ? f.limite * 4 : f.limite;
        for(let n = 0; n <= lim && (n - 1) * c <= raioMax; n++){
            if (f.ordem === 'proximidade' && l.length >= quer) {
                const corte = l.map((x)=>x.d).sort((p, q)=>p - q)[quer - 1];
                if (corte <= (n - 1) * c) break;
            }
            for(let cx = x0 - n; cx <= x0 + n; cx++)for(let cy = y0 - n; cy <= y0 + n; cy++){
                if (cx < 0 || cy < 0 || cx > lim || cy > lim || Math.max(Math.abs(cx - x0), Math.abs(cy - y0)) !== n) continue;
                if (bicho) for(let v = 0; v <= CACA.vagas; v++){
                    const m = cacaVaga(w, cx, cy, v, s.t);
                    if (m) criatura(m);
                }
                else for (const q of pontosDaCelula(cx, cy))fixo(q);
            }
        }
    } else if (f.categoria === 'chefes') for (const c of w.cacadas?.chefes || []){
        if (c.vida > 0 && s.t < c.vai) criatura(chefeAlvo(c));
    }
    else if (f.categoria === 'castelos') {
        const pede = buscaSimples(f.nome);
        for (const b of governors(w))if (b !== s && noMapa(b) && noNivel(b.levels[0]) && (!pede || buscaSimples(lordOf(b) + ' ' + (b.cityName || '')).includes(pede))) poe({
            cat: 'castelos',
            n: b.levels[0],
            p: b.base.slice(),
            nome: b.cityName || lordOf(b),
            cidade: {
                senhor: lordOf(b),
                aliado: allied(s, b),
                clan: b.region?.clan
            },
            livre: true,
            motivo: allied(s, b) ? 'Aliado' : safeUntil(b) > s.t ? 'Sob proteção' : newcomer(b, s.t) ? 'Reino iniciante' : ''
        });
    } else for (const m of [
        ...MARCOS,
        {
            nome: 'Capital Imperial',
            p: capital,
            provincia: 9,
            sede: true,
            arte: 'marco_9'
        }
    ])poe({
        cat: 'marcos',
        n: 0,
        p: m.p,
        nome: m.nome,
        marco: m,
        livre: true,
        motivo: ''
    });
    const perto = (x, y)=>x.d - y.d || x.p[0] - y.p[0] || x.p[1] - y.p[1];
    l.sort(perto);
    const total = l.length;
    let r = l;
    const avalia = (x)=>{
        x.seg = marchSeconds(w, s, x.p, passo);
        if (x.alvo) {
            const e = x.livre ? cacaEscala(w, s, x.alvo) : null;
            x.dificuldade = e ? e.dificuldade : x.livre ? 3 : 4;
            x.poder = Math.round(cacaForca(x.n) * cacaEspecie(x.e).vulto * 10);
            x.nota = x.livre ? BUSCA_FATOR[x.dificuldade] * sum(cacaPremio(s, x.alvo).recursos) / (2 * x.seg + CACA.combateMs / 1000) : 0;
        } else if (x.k !== undefined && x.k < 4) {
            const q = Math.min(carga, x.estoque || 0), c = coletaSegundos(w, s, x.p, passo, q);
            x.nota = x.livre ? q / (2 * x.seg + c + 1) : 0;
        } else if (x.k !== undefined) {
            x.dificuldade = x.livre ? buscaRisco(w, s, x.p, x.k, a) : 4;
            x.nota = x.livre ? BUSCA_FATOR[x.dificuldade] * x.n / (2 * x.seg + 1) : 0;
        }
        return x;
    };
    const pesa = f.dificuldade >= 0 || f.recomendado || f.ordem === 'dificuldade' || f.ordem === 'recomendacao';
    if (f.ordem === 'nivel') r = l.slice().sort((x, y)=>y.n - x.n || perto(x, y));
    if (pesa) {
        r = r.slice(0, 60).map(avalia);
        if (f.dificuldade >= 0) r = r.filter((x)=>x.dificuldade === f.dificuldade);
        if (f.recomendado) r = r.filter((x)=>(x.nota || 0) > 0 && (x.dificuldade === undefined || x.dificuldade <= 1));
        if (f.ordem === 'dificuldade') r.sort((x, y)=>(x.dificuldade ?? 0) - (y.dificuldade ?? 0) || perto(x, y));
        if (f.ordem === 'recomendacao') r.sort((x, y)=>(y.nota || 0) - (x.nota || 0) || perto(x, y));
    }
    r = r.slice(0, f.limite);
    if (!pesa) r.forEach(avalia);
    const melhor = r.reduce((m, x)=>x.livre && (x.nota || 0) > 0 && (x.dificuldade === undefined || x.dificuldade <= 1) && (!m || x.nota > m.nota) ? x : m, null);
    if (melhor) melhor.melhor = true;
    return {
        filtro: f,
        total,
        lista: r
    };
}
function buscaVale(w, s, x) {
    if (x.alvo) {
        const m = monstroEm(w, x.p, s.t);
        return !!m && m.id === x.id;
    }
    if (x.cat === 'castelos') return !!town(w, x.p);
    if (x.k !== undefined && x.k < 4) return nodeStock(w, x.p, s.t) > 0 && !pontoOcupado(w, x.p);
    if (x.k !== undefined) return !(w.used?.[String(x.p)] > s.t);
    return true;
}
function buscaParecido(w, s, x) {
    const l = buscaReino(w, s, {
        categoria: x.cat,
        especie: x.e || '',
        limite: 24
    }).lista.filter((y)=>!same(y.p, x.p)).sort((a, b)=>Math.abs(a.n - x.n) - Math.abs(b.n - x.n) || a.d - b.d);
    return l[0] || null;
}
const LOJA_VERSAO = 2;
const LOJA_RARIDADES = {
    comum: 'Comum',
    rara: 'Rara',
    epica: 'Épica',
    lendaria: 'Lendária',
    imperial: 'Imperial'
};
const LOJA_CATEGORIAS = [
    {
        id: 'pacotes',
        nome: 'Pacotes Reais',
        arte: 'pacote_ouro'
    },
    {
        id: 'ofertas',
        nome: 'Ofertas',
        arte: 'oferta_obra'
    },
    {
        id: 'recompensas',
        nome: 'Recompensas especiais',
        arte: 'loja_cesta'
    },
    {
        id: 'molduras',
        nome: 'Molduras de perfil',
        arte: 'moldura_rubis'
    },
    {
        id: 'governante',
        nome: 'Governante',
        arte: 'portrait_elmo_coroado'
    },
    {
        id: 'cosmeticos',
        nome: 'Cosméticos de marcha',
        arte: 'marcha_ouro'
    },
    {
        id: 'castelo',
        nome: 'Estética do castelo',
        arte: 'portao_vis_real'
    },
    {
        id: 'estandartes',
        nome: 'Estandartes',
        arte: 'estandarte_vis_real'
    },
    {
        id: 'aceleradores',
        nome: 'Aceleradores',
        arte: 'item_build3600'
    },
    {
        id: 'suprimentos',
        nome: 'Suprimentos',
        arte: 'item_carga4'
    },
    {
        id: 'teletransportes',
        nome: 'Teletransportes',
        arte: 'item_tpTarget'
    },
    {
        id: 'protecoes',
        nome: 'Proteções',
        arte: 'item_shield24'
    }
];
const LOJA_VALOR = {
    speed3600: 18,
    speed28800: 135,
    build3600: 15,
    research3600: 15,
    train3600: 12,
    heal3600: 8,
    march25: 12,
    carga1: 10,
    carga4: 38,
    carga12: 108,
    buffProd8: 30,
    vigor25: 18,
    vigor50: 34,
    vigor100: 64,
    shield8: 40,
    shield24: 105,
    repair: 6,
    tpRandom: 40,
    tpAlliance: 80,
    tpTarget: 180,
    bauTesouro: 86
};
const LOJA_HORAS = {
    speed3600: 1,
    speed28800: 8,
    build3600: 1,
    research3600: 1,
    train3600: 1,
    heal3600: 1,
    bauTesouro: 2
};
const LOJA_COSMETICOS = [
    [
        'molduras',
        'carvalho',
        'Carvalho antigo',
        'comum',
        30,
        'Tábuas de carvalho presas por cantoneiras de ferro.'
    ],
    [
        'molduras',
        'freixo',
        'Freixo claro',
        'comum',
        30,
        'Madeira clara com roseta de bronze em cada canto.'
    ],
    [
        'molduras',
        'palicada',
        'Paliçada',
        'comum',
        45,
        'Estacas apontadas e amarradas, como a primeira cerca do vale.'
    ],
    [
        'molduras',
        'rebites',
        'Ferro rebitado',
        'comum',
        40,
        'Chapa escura fechada por quarenta rebites.'
    ],
    [
        'molduras',
        'bronzeantigo',
        'Bronze antigo',
        'comum',
        55,
        'Bronze coberto pelo azinhavre dos séculos.'
    ],
    [
        'molduras',
        'estanho',
        'Estanho polido',
        'comum',
        35,
        'Cantos largos e frisos gêmeos de estanho.'
    ],
    [
        'molduras',
        'cobre',
        'Cobre martelado',
        'comum',
        45,
        'Marcas de martelo do mestre caldeireiro.'
    ],
    [
        'molduras',
        'couro',
        'Couro de sela',
        'comum',
        50,
        'Couro costurado à mão, com quatro fivelas.'
    ],
    [
        'molduras',
        'corda',
        'Cordame',
        'comum',
        40,
        'Três cabos torcidos e presos por grampos de ferro.'
    ],
    [
        'molduras',
        'pedra',
        'Pedra de cantaria',
        'comum',
        60,
        'Blocos assentados sem argamassa.'
    ],
    [
        'molduras',
        'tijolo',
        'Olaria do vale',
        'comum',
        50,
        'Tijolo cozido com cantos de pedra.'
    ],
    [
        'molduras',
        'vime',
        'Colheita trançada',
        'comum',
        80,
        'Vime trançado com quatro feixes de trigo.'
    ],
    [
        'molduras',
        'nobre',
        'Prata nobre',
        'rara',
        140,
        'Prata lavrada com flor-de-lis no alto.'
    ],
    [
        'molduras',
        'cavaleiro',
        'Cavaleiro',
        'rara',
        180,
        'Aço de armadura, espadas cruzadas e escudo rubro.'
    ],
    [
        'molduras',
        'fortaleza',
        'Fortaleza',
        'rara',
        160,
        'Muralha com ameias e quatro torreões.'
    ],
    [
        'molduras',
        'floresta',
        'Floresta',
        'rara',
        120,
        'Galhos vivos, folhas de carvalho e frutos vermelhos.'
    ],
    [
        'molduras',
        'inverno',
        'Inverno',
        'rara',
        150,
        'Prata fria, flocos nos cantos e pingentes de gelo.'
    ],
    [
        'molduras',
        'mercador',
        'Mercador',
        'rara',
        170,
        'Nogueira escura forrada de moedas.'
    ],
    [
        'molduras',
        'explorador',
        'Explorador',
        'rara',
        130,
        'Rosa dos ventos e escala de navegação.'
    ],
    [
        'molduras',
        'guardiao',
        'Guardião',
        'rara',
        160,
        'Quatro escudos azuis e uma torre de ouro.'
    ],
    [
        'molduras',
        'galhada',
        'Galhada',
        'rara',
        110,
        'Nogueira com galhadas e âmbar.'
    ],
    [
        'molduras',
        'vinhedo',
        'Vinhedo',
        'rara',
        100,
        'Ramos de videira carregados de uva.'
    ],
    [
        'molduras',
        'esmeraldas',
        'Esmeraldas',
        'epica',
        340,
        'Ouro cravejado de verde. Um brilho percorre as pedras.'
    ],
    [
        'molduras',
        'rubis',
        'Rubis',
        'epica',
        360,
        'Ouro cravejado de vermelho, com luz pulsando nas pedras.'
    ],
    [
        'molduras',
        'safiras',
        'Safiras',
        'epica',
        350,
        'Prata cravejada de azul, com cintilação lenta.'
    ],
    [
        'molduras',
        'gloria',
        'Glória militar',
        'epica',
        420,
        'Louros, espadas e a águia no escudo. Faíscas sobem do metal.'
    ],
    [
        'molduras',
        'trigal',
        'Trigal dourado',
        'epica',
        300,
        'Espigas de ouro e sol da colheita. Folhas ao vento.'
    ],
    [
        'molduras',
        'falcao',
        'Asas do falcão',
        'epica',
        400,
        'Asas abertas de prata. Penas caem de leve.'
    ],
    [
        'molduras',
        'vitral',
        'Vitral',
        'epica',
        280,
        'Vidro de catedral, com luz que atravessa as cores.'
    ],
    [
        'molduras',
        'mare',
        'Maré',
        'epica',
        320,
        'Ondas de prata e pérolas, com reflexo de água.'
    ],
    [
        'molduras',
        'chamas',
        'Chamas',
        'lendaria',
        900,
        'Ferro negro em fogo vivo.'
    ],
    [
        'molduras',
        'gelo',
        'Gelo eterno',
        'lendaria',
        850,
        'Cristais que nunca derretem, sob neve fina.'
    ],
    [
        'molduras',
        'obsidiana',
        'Obsidiana',
        'lendaria',
        800,
        'Vidro de vulcão com lava correndo por dentro.'
    ],
    [
        'molduras',
        'tempestade',
        'Tempestade',
        'lendaria',
        1000,
        'Nuvem carregada e relâmpagos nos cantos.'
    ],
    [
        'molduras',
        'dragao',
        'Dragão',
        'lendaria',
        1200,
        'Duas cabeças de escama verde e olhos em brasa.'
    ],
    [
        'molduras',
        'ouroimperial',
        'Ouro imperial',
        'lendaria',
        700,
        'Ouro de lei, coroa, águia e louros, com brilho corrido.'
    ],
    [
        'molduras',
        'coroareal',
        'Coroa Real',
        'imperial',
        2400,
        'A coroa sobre veludo, safiras e raios de luz.'
    ],
    [
        'molduras',
        'diamantes',
        'Diamantes',
        'imperial',
        2800,
        'Trinta e oito diamantes e luz de prisma.'
    ],
    [
        'molduras',
        'solimperial',
        'Sol da Coroa de Ferro',
        'imperial',
        2000,
        'O sol do reino atrás da coroa de ferro.'
    ],
    [
        'molduras',
        'eclipse',
        'Eclipse',
        'imperial',
        1600,
        'As fases da lua em platina, com halo violeta.'
    ],
    [
        'retratos',
        'elmocoroado',
        'Elmo coroado',
        'rara',
        180,
        'Aço polido sob uma coroa de rubis.',
        'portrait_elmo_coroado'
    ],
    [
        'retratos',
        'elmogelo',
        'Vigia do inverno',
        'epica',
        320,
        'Elmo de aço azul e olhos de gelo.',
        'portrait_elmo_gelo'
    ],
    [
        'retratos',
        'elmoobsidiana',
        'Cavaleiro das cinzas',
        'epica',
        360,
        'Elmo negro com brasa no olhar.',
        'portrait_elmo_obsidiana'
    ],
    [
        'retratos',
        'elmosolar',
        'Rosto do sol',
        'lendaria',
        0,
        'Elmo de ouro com coroa de raios.',
        'portrait_elmo_solar'
    ],
    [
        'simbolos',
        'estrela',
        'Estrela',
        'comum',
        40,
        'Símbolo de oito pontas para o brasão.',
        'simbolo_estrela'
    ],
    [
        'simbolos',
        'chave',
        'Chave',
        'comum',
        50,
        'A chave da cidade, para o brasão.',
        'simbolo_chave'
    ],
    [
        'simbolos',
        'machados',
        'Machados',
        'comum',
        60,
        'Machados cruzados, para o brasão.',
        'simbolo_machados'
    ],
    [
        'simbolos',
        'chama',
        'Chama',
        'rara',
        100,
        'A chama do altar, para o brasão.',
        'simbolo_chama'
    ],
    [
        'cores_titulo',
        'prata',
        'Título em prata',
        'comum',
        60,
        'O título honorífico escrito em prata.',
        'titulo_cor_prata'
    ],
    [
        'cores_titulo',
        'esmeralda',
        'Título em esmeralda',
        'rara',
        120,
        'O título honorífico em verde vivo.',
        'titulo_cor_esmeralda'
    ],
    [
        'cores_titulo',
        'safira',
        'Título em safira',
        'rara',
        120,
        'O título honorífico em azul vivo.',
        'titulo_cor_safira'
    ],
    [
        'cores_titulo',
        'rubi',
        'Título em rubi',
        'rara',
        120,
        'O título honorífico em vermelho vivo.',
        'titulo_cor_rubi'
    ],
    [
        'cores_titulo',
        'ouro',
        'Título em ouro',
        'epica',
        280,
        'O título honorífico em ouro, com brilho.',
        'titulo_cor_ouro'
    ],
    [
        'cores_titulo',
        'bronze',
        'Título em bronze',
        'rara',
        0,
        'O título honorífico em bronze velho.',
        'titulo_cor_bronze'
    ],
    [
        'cores_titulo',
        'aurora',
        'Título da aurora',
        'lendaria',
        620,
        'As cores da aurora correm pelo título.',
        'titulo_cor_aurora'
    ],
    [
        'fundos',
        'alvorada',
        'Alvorada no vale',
        'rara',
        140,
        'O sol nasce atrás do castelo.',
        'fundo_alvorada'
    ],
    [
        'fundos',
        'poente',
        'Último sol',
        'rara',
        150,
        'Céu de brasa sobre as serras.',
        'fundo_poente'
    ],
    [
        'fundos',
        'tempestade',
        'Noite de tempestade',
        'epica',
        280,
        'Um raio cai atrás das torres.',
        'fundo_tempestade'
    ],
    [
        'fundos',
        'aurora',
        'Aurora do norte',
        'epica',
        340,
        'Véus de luz sobre a neve.',
        'fundo_aurora'
    ],
    [
        'fundos',
        'luar',
        'Luar sobre o castelo',
        'epica',
        0,
        'Lua cheia, estrelas e janelas acesas.',
        'fundo_luar'
    ],
    [
        'marchas',
        'folhas',
        'Outono em marcha',
        'rara',
        150,
        'Folhas de outono seguem as suas marchas.',
        'marcha_folhas'
    ],
    [
        'marchas',
        'brasas',
        'Rastro de brasas',
        'epica',
        320,
        'Brasas sobem do chão por onde a tropa passa.',
        'marcha_brasas'
    ],
    [
        'marchas',
        'neve',
        'Ventos do norte',
        'epica',
        320,
        'Flocos de neve acompanham a coluna.',
        'marcha_neve'
    ],
    [
        'marchas',
        'ouro',
        'Cortejo dourado',
        'lendaria',
        650,
        'Pó de ouro cai atrás do estandarte.',
        'marcha_ouro'
    ],
    [
        'chegadas',
        'clarins',
        'Toque de clarins',
        'rara',
        160,
        'Raios de luz abrem quando a tropa chega.',
        'chegada_clarins'
    ],
    [
        'chegadas',
        'petalas',
        'Chuva de pétalas',
        'rara',
        180,
        'O reino recebe os seus com flores.',
        'chegada_petalas'
    ],
    [
        'chegadas',
        'relampago',
        'Relâmpago',
        'epica',
        380,
        'Um raio cai no ponto de chegada.',
        'chegada_relampago'
    ],
    [
        'chegadas',
        'coroa',
        'Coroação',
        'lendaria',
        700,
        'A coroa surge sobre a tropa vitoriosa.',
        'chegada_coroa'
    ],
    [
        'luzes',
        'azul',
        'Fogo azul',
        'rara',
        140,
        'Braseiros e tochas da cidade em azul.',
        'luz_azul'
    ],
    [
        'luzes',
        'verde',
        'Fogo esmeralda',
        'rara',
        140,
        'Braseiros e tochas da cidade em verde.',
        'luz_verde'
    ],
    [
        'luzes',
        'rubra',
        'Fogo rubro',
        'rara',
        150,
        'Braseiros e tochas da cidade em vermelho.',
        'luz_rubra'
    ],
    [
        'luzes',
        'violeta',
        'Fogo violeta',
        'epica',
        290,
        'Braseiros e tochas da cidade em violeta.',
        'luz_violeta'
    ],
    [
        'luzes',
        'diamante',
        'Fogo de diamante',
        'lendaria',
        0,
        'Chama branca, quase prata.',
        'luz_diamante'
    ],
    [
        'portoes',
        'panos',
        'Portão em festa',
        'rara',
        180,
        'Dois panos com o seu brasão no portão.',
        'portao_vis_panos'
    ],
    [
        'portoes',
        'lanternas',
        'Portão das lanternas',
        'rara',
        160,
        'Um cordão de lanternas acesas sobre a entrada.',
        'portao_vis_lanternas'
    ],
    [
        'portoes',
        'real',
        'Portão real',
        'lendaria',
        750,
        'Panos com o brasão, lanternas e coroa de luz.',
        'portao_vis_real'
    ],
    [
        'pracas',
        'estatua',
        'Estátua do fundador',
        'epica',
        300,
        'Bronze antigo com coroa de ouro, na praça.',
        'praca_estatua'
    ],
    [
        'pracas',
        'fonte',
        'Fonte dos lírios',
        'epica',
        340,
        'Água corrente e flor-de-lis de ouro, na praça.',
        'praca_fonte'
    ],
    [
        'pracas',
        'obelisco',
        'Obelisco da vitória',
        'lendaria',
        680,
        'Pedra negra, ouro e rubis, na praça.',
        'praca_obelisco'
    ],
    [
        'estandartes_vivos',
        'franja',
        'Franja dourada',
        'rara',
        120,
        'Borda e franja de ouro no estandarte.',
        'estandarte_vis_franja'
    ],
    [
        'estandartes_vivos',
        'geada',
        'Estandarte da geada',
        'epica',
        300,
        'Flocos em volta do estandarte.',
        'estandarte_vis_geada'
    ],
    [
        'estandartes_vivos',
        'brasas',
        'Estandarte em brasas',
        'epica',
        300,
        'Fagulhas em volta do estandarte.',
        'estandarte_vis_brasas'
    ],
    [
        'estandartes_vivos',
        'real',
        'Estandarte real',
        'lendaria',
        0,
        'Franja de ouro e estrelas que cintilam.',
        'estandarte_vis_real'
    ]
].map(([grupo, id, nome, raridade, preco, descricao, arte])=>({
        grupo,
        id,
        nome,
        raridade,
        preco,
        descricao,
        arte: arte || 'moldura_' + id
    }));
const LOJA_GRUPOS = {
    molduras: [
        'molduras',
        'Moldura'
    ],
    retratos: [
        'governante',
        'Retrato'
    ],
    cores_titulo: [
        'governante',
        'Cor do título'
    ],
    fundos: [
        'governante',
        'Fundo do perfil'
    ],
    marchas: [
        'cosmeticos',
        'Aparência de marcha'
    ],
    chegadas: [
        'cosmeticos',
        'Chegada da tropa'
    ],
    luzes: [
        'castelo',
        'Iluminação'
    ],
    portoes: [
        'castelo',
        'Portão'
    ],
    pracas: [
        'castelo',
        'Monumento'
    ],
    simbolos: [
        'estandartes',
        'Símbolo do brasão'
    ],
    estandartes_vivos: [
        'estandartes',
        'Estandarte vivo'
    ]
};
const LOJA = {
    versao: LOJA_VERSAO,
    moeda: {
        nome: 'Moeda Real',
        plural: 'Moedas Reais',
        arte: 'moeda_real',
        artePequena: 'moeda_real_p',
        livro: 200,
        historico: 120
    },
    feitos: [
        [
            'c10',
            'Castelo 10',
            'castelo',
            10,
            20
        ],
        [
            'c15',
            'Castelo 15',
            'castelo',
            15,
            30
        ],
        [
            'c20',
            'Castelo 20',
            'castelo',
            20,
            50
        ],
        [
            'c25',
            'Castelo 25',
            'castelo',
            25,
            80
        ],
        [
            'c30',
            'Castelo 30',
            'castelo',
            30,
            120
        ],
        [
            'c35',
            'Castelo 35',
            'castelo',
            35,
            160
        ],
        [
            'c40',
            'Castelo 40',
            'castelo',
            40,
            300
        ],
        [
            'gigante',
            'Gigante de granito derrubado',
            'gigante',
            1,
            30
        ],
        [
            'rei',
            'Rei das Cinzas derrubado',
            'reicinzas',
            1,
            60
        ],
        [
            'trono',
            'Primeira coroa da capital',
            'capital',
            1,
            100
        ],
        [
            'sabio',
            'Cem níveis de pesquisa',
            'estudos',
            100,
            40
        ],
        [
            'mestre',
            'Duzentos níveis de pesquisa',
            'estudos',
            200,
            80
        ],
        [
            'cacador',
            'Cem caçadas vencidas',
            'cacadas',
            100,
            20
        ],
        [
            'lenda',
            'Quinhentas caçadas vencidas',
            'cacadas',
            500,
            60
        ],
        [
            'guerra',
            'Cinquenta batalhas vencidas',
            'batalhas',
            50,
            40
        ],
        [
            'baluarte',
            'Vinte e cinco ataques repelidos',
            'defesas',
            25,
            30
        ],
        [
            'celeiro',
            'Dez milhões trazidos do mapa',
            'colheita',
            10000000,
            50
        ]
    ].map(([id, nome, tipo, n, moedas])=>({
            id,
            nome,
            tipo,
            n,
            moedas
        })),
    eventos: [
        {
            id: 'ev_rei',
            nome: 'Queda do Rei das Cinzas',
            tipo: 'reicinzas',
            moedas: 15,
            porMes: 2,
            arte: 'busca_chefes'
        },
        {
            id: 'ev_capital',
            nome: 'Vitória na disputa da capital',
            tipo: 'capital',
            moedas: 40,
            porMes: 2,
            arte: 'imperial_capital'
        }
    ],
    tetoEventosLocal: 600,
    cesta: {
        id: 'cesta',
        nome: 'Cesta do intendente',
        arte: 'loja_cesta',
        itens: {
            carga1: 1,
            build900: 2,
            research900: 2,
            heal900: 2,
            vigor10: 1
        }
    },
    cotas: {
        aceleracao: {
            nome: 'aceleração',
            unidade: 'h',
            semana: 20,
            mes: 60
        },
        suprimento: {
            nome: 'carregamentos',
            unidade: 'h de produção',
            semana: 36
        },
        vigor: {
            nome: 'vigor',
            unidade: 'pontos',
            semana: 300
        },
        protecao: {
            nome: 'proteção',
            unidade: 'h',
            semana: 48
        }
    },
    pacotes: [
        {
            id: 'madeira',
            nome: 'Pacote Madeira',
            arte: 'pacote_madeira',
            raridade: 'comum',
            centavos: 260,
            moedas: 100,
            exige: 3,
            mes: 4,
            itens: {
                speed3600: 1,
                build3600: 1,
                carga1: 2
            },
            descricao: 'Um baú rústico para começar.'
        },
        {
            id: 'ferro',
            nome: 'Pacote Ferro',
            arte: 'pacote_ferro',
            raridade: 'comum',
            centavos: 790,
            moedas: 320,
            exige: 5,
            mes: 3,
            itens: {
                speed3600: 2,
                build3600: 2,
                train3600: 2,
                heal3600: 2,
                carga4: 1,
                vigor25: 2
            },
            descricao: 'Cofre reforçado com placas de ferro.'
        },
        {
            id: 'bronze',
            nome: 'Pacote Bronze',
            arte: 'pacote_bronze',
            raridade: 'rara',
            centavos: 1490,
            moedas: 650,
            exige: 8,
            mes: 2,
            itens: {
                bauTesouro: 1,
                speed3600: 4,
                build3600: 3,
                research3600: 3,
                train3600: 3,
                heal3600: 3,
                vigor50: 1,
                tpAlliance: 1
            },
            cosmetico: [
                'cores_titulo',
                'bronze'
            ],
            descricao: 'Baú entalhado, com cor de título exclusiva.'
        },
        {
            id: 'prata',
            nome: 'Pacote Prata',
            arte: 'pacote_prata',
            raridade: 'epica',
            centavos: 2990,
            moedas: 1400,
            exige: 10,
            mes: 2,
            itens: {
                bauTesouro: 2,
                speed3600: 8,
                build3600: 6,
                research3600: 6,
                train3600: 5,
                heal3600: 5,
                carga12: 1,
                vigor50: 2,
                shield8: 1,
                tpAlliance: 1
            },
            cosmetico: [
                'fundos',
                'luar'
            ],
            descricao: 'Cofre nobre prateado, com fundo de perfil exclusivo.'
        },
        {
            id: 'ouro',
            nome: 'Pacote Ouro',
            arte: 'pacote_ouro',
            raridade: 'lendaria',
            centavos: 5990,
            moedas: 3000,
            exige: 12,
            mes: 1,
            itens: {
                bauTesouro: 4,
                speed28800: 2,
                speed3600: 4,
                build3600: 8,
                research3600: 8,
                train3600: 6,
                heal3600: 6,
                carga12: 2,
                vigor100: 2,
                shield24: 1,
                tpTarget: 1
            },
            cosmetico: [
                'estandartes_vivos',
                'real'
            ],
            descricao: 'Tesouro real, com estandarte vivo exclusivo.'
        },
        {
            id: 'diamante',
            nome: 'Pacote Diamante',
            arte: 'pacote_diamante',
            raridade: 'imperial',
            centavos: 11990,
            moedas: 6400,
            exige: 15,
            mes: 1,
            itens: {
                bauTesouro: 8,
                speed28800: 4,
                speed3600: 8,
                build3600: 14,
                research3600: 14,
                train3600: 10,
                heal3600: 10,
                carga12: 5,
                vigor100: 4,
                shield24: 2,
                tpTarget: 2
            },
            cosmetico: [
                'retratos',
                'elmosolar'
            ],
            extra: [
                'luzes',
                'diamante'
            ],
            descricao: 'Tesouro imperial, com retrato e iluminação exclusivos.'
        }
    ],
    cosmeticoRepetido: {
        bauTesouro: 1
    },
    avulsos: [
        [
            'aceleradores',
            'speed3600',
            10,
            'aceleracao',
            1
        ],
        [
            'aceleradores',
            'speed28800',
            2,
            'aceleracao',
            8
        ],
        [
            'aceleradores',
            'build3600',
            10,
            'aceleracao',
            1
        ],
        [
            'aceleradores',
            'research3600',
            10,
            'aceleracao',
            1
        ],
        [
            'aceleradores',
            'train3600',
            10,
            'aceleracao',
            1
        ],
        [
            'aceleradores',
            'heal3600',
            10,
            'aceleracao',
            1
        ],
        [
            'aceleradores',
            'march25',
            10
        ],
        [
            'suprimentos',
            'carga1',
            10,
            'suprimento',
            1
        ],
        [
            'suprimentos',
            'carga4',
            6,
            'suprimento',
            4
        ],
        [
            'suprimentos',
            'carga12',
            3,
            'suprimento',
            12
        ],
        [
            'suprimentos',
            'vigor25',
            6,
            'vigor',
            25
        ],
        [
            'suprimentos',
            'vigor50',
            4,
            'vigor',
            50
        ],
        [
            'suprimentos',
            'vigor100',
            2,
            'vigor',
            100
        ],
        [
            'suprimentos',
            'buffProd8',
            3
        ],
        [
            'teletransportes',
            'tpRandom',
            2
        ],
        [
            'teletransportes',
            'tpAlliance',
            2
        ],
        [
            'teletransportes',
            'tpTarget',
            1
        ],
        [
            'protecoes',
            'shield8',
            4,
            'protecao',
            8
        ],
        [
            'protecoes',
            'shield24',
            2,
            'protecao',
            24
        ],
        [
            'protecoes',
            'repair',
            20
        ]
    ],
    ofertas: [
        {
            id: 'of_muralha',
            cofre: true,
            nome: 'Vigília da Torre',
            arte: 'pacote_bronze',
            raridade: 'rara',
            desconto: 10,
            mes: 1,
            itens: {
                build3600: 1,
                heal3600: 1
            },
            descricao: 'Uma hora de construção e uma de cura.'
        },
        {
            id: 'of_chanceler',
            cofre: true,
            nome: 'Legado do Chanceler',
            arte: 'pacote_ouro',
            raridade: 'epica',
            desconto: 15,
            mes: 1,
            itens: {
                build3600: 2,
                research3600: 2,
                speed3600: 1
            },
            descricao: 'Duas horas de construção, duas de pesquisa e uma universal.'
        },
        {
            id: 'of_soberano',
            cofre: true,
            nome: 'Tesouro do Soberano',
            arte: 'pacote_diamante',
            raridade: 'imperial',
            desconto: 20,
            mes: 1,
            itens: {
                speed28800: 1,
                train3600: 2,
                heal3600: 2
            },
            descricao: 'Oito horas universais, duas de treino e duas de cura.'
        },
        {
            id: 'of_obra',
            nome: 'Canteiro completo',
            arte: 'oferta_obra',
            raridade: 'comum',
            desconto: 15,
            semana: 2,
            itens: {
                build3600: 4,
                carga4: 1
            },
            descricao: 'Para uma obra que não pode esperar.'
        },
        {
            id: 'of_estudo',
            nome: 'Mesa dos sábios',
            arte: 'oferta_estudo',
            raridade: 'comum',
            desconto: 15,
            semana: 2,
            itens: {
                research3600: 4,
                buffProd8: 1
            },
            descricao: 'Quatro horas de pesquisa e uma bênção da colheita.'
        },
        {
            id: 'of_campanha',
            nome: 'Mochila de campanha',
            arte: 'oferta_campanha',
            raridade: 'rara',
            desconto: 15,
            semana: 2,
            itens: {
                vigor50: 2,
                march25: 2,
                heal3600: 2
            },
            descricao: 'Vigor, passo rápido e cura para uma semana de caça.'
        },
        {
            id: 'of_mudanca',
            nome: 'Mudança segura',
            arte: 'oferta_mudanca',
            raridade: 'rara',
            desconto: 12,
            semana: 1,
            itens: {
                tpTarget: 1,
                shield8: 1
            },
            descricao: 'Muda a cidade e protege a chegada.'
        },
        {
            id: 'of_cavaleiro',
            nome: 'Conjunto do cavaleiro',
            arte: 'oferta_cavaleiro',
            raridade: 'epica',
            desconto: 20,
            cosmeticos: [
                [
                    'molduras',
                    'cavaleiro'
                ],
                [
                    'retratos',
                    'elmocoroado'
                ],
                [
                    'chegadas',
                    'clarins'
                ],
                [
                    'simbolos',
                    'machados'
                ]
            ],
            descricao: 'Moldura, retrato, chegada e símbolo. O que já é seu sai da conta.'
        }
    ]
};
const cityGap = (a, b)=>Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
const seatOf = (b)=>Number.isInteger(b.seat) ? b.seat : seats.findIndex((x)=>same(x, b.base));
function lordOf(b) {
    const i = seatOf(b);
    if (b.ia) return b.ia.nome + ' · IA';
    if (i < 0) return 'Valedouro';
    if (b.human) return i === 0 ? 'Altamar' : i >= rivals.length && (b.perfil?.nome || b.publico?.nome) || 'Jogador ' + (i + 2);
    return rivals[i] ? rivals[i] + ' · IA' : 'Cidade abandonada';
}
function landForCity(p) {
    if (!inRealm(p) || capitalDistrict(p) || same(p, first) || same(p, starterWood)) return false;
    const t = tile(p);
    return t.k === 8 || t.k === -1 || t.k === 7 && t.name === 'Terreno livre';
}
function cityBlock(w, b, p, mode = 'alvo') {
    const r = RULES.teleporte;
    if (!landForCity(p) || torreEm(w, p)) return 'TERRAIN';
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
    if (!b.won && (b === w || b.human) && b.story) {
        const q = pertoDe(p, 40, (t, q)=>t.k === 4 && t.l === 1 && !(w.used[String(q)] > w.t));
        if (q) b.posto = q;
    }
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
        if (b.fora) return validIa(b) && b.base[1] === i && (!i || b.seat === i - 1);
        if (!inRealm(b.base) || capitalDistrict(b.base)) return false;
        if (b.seat !== undefined && b.seat !== i - 1) return false;
        if (b.moved !== undefined && !(Number.isSafeInteger(b.moved) && b.moved >= 0 && b.moved <= b.t)) return false;
        const k = b.base[0] * size + b.base[1];
        if (vistos.has(k)) return false;
        vistos.add(k);
        return true;
    });
}
const REINO_FUNDADOR = 13;
const lugaresOk = (n)=>Number.isInteger(n) && n >= REINO_FUNDADOR && n <= RULES.reino.vagas;
const primeiroPosto = (s)=>s?.posto || first;
const postoFacil = (s, p)=>s?.posto ? same(p, s.posto) && !s.won : same(p, first);
const validPosto = (s)=>s.posto === undefined || Array.isArray(s.posto) && s.posto.length === 2 && inRealm(s.posto) && tile(s.posto).k === 4;
function pertoDe(p, raio, serve) {
    let melhor = null, d = Infinity;
    for(let dx = -raio; dx <= raio; dx++)for(let dy = -raio; dy <= raio; dy++){
        const n = Math.hypot(dx, dy);
        if (!n || n > raio || n >= d) continue;
        const q = [
            p[0] + dx,
            p[1] + dy
        ];
        if (inRealm(q) && serve(tile(q), q)) {
            melhor = q;
            d = n;
        }
    }
    return melhor;
}
function lugarNovo(w, b) {
    const r = RULES.reino.ingresso, todos = governors(w).filter((g)=>g !== b), n = todos.length, gente = PROVINCIAS.map(()=>0);
    for (const g of todos)if (g.human) gente[provinciaDe(g.base)]++;
    let melhor = null, nota = Infinity, achados = 0;
    for(let k = 0; k < r.tentativas && achados < r.candidatos; k++){
        const p = [
            hash(k, n, seed + 1709) % size,
            hash(n, k, seed + 2903) % size
        ];
        if (regionInfo(p).material > 2 || !provinciaDe(p) || cityBlock(w, b, p, 'aleatorio')) continue;
        if (todos.some((g)=>cityGap(g.base, p) < r.folga)) continue;
        const posto = pertoDe(p, r.posto, (t, q)=>t.k === 4 && t.l === 1 && !(w.used[String(q)] > w.t));
        if (!posto || !pertoDe(p, r.bosque, (t)=>t.k === 0)) continue;
        achados++;
        const viz = todos.filter((g)=>cityGap(g.base, p) <= r.vizinhanca).length;
        const v = Math.abs(viz - r.vizinhos) + gente[provinciaDe(p)] * .5;
        if (v < nota) {
            nota = v;
            melhor = {
                p,
                posto
            };
        }
    }
    return melhor;
}
function ingressa(w) {
    const i = w.bots.length + 1;
    check(lugaresOk(i + 1), 'REINO_CHEIO');
    const b = initial(w.t);
    b.seat = i - 1;
    b.human = true;
    b.pioneer = true;
    b.next = Number.MAX_SAFE_INTEGER;
    b.levels = names.map((_, k)=>+[
            0,
            13
        ].includes(k));
    b.army = zero();
    b.r = [
        200,
        0,
        0,
        0
    ];
    b.boost = 0;
    b.inventory = {
        supplies: 1,
        tpStart: 1
    };
    b.region.shield = w.t + day * 3;
    b.region.clan = -1;
    b.used = {};
    const lugar = lugarNovo(w, b);
    check(lugar, 'REINO_CHEIO');
    b.base = lugar.p;
    b.posto = lugar.posto;
    b.story = storyNew();
    b.perfil = perfilNew();
    vipIniciar(b);
    ensureLayout(b);
    fichaPessoal(b);
    w.bots.push(b);
    registrarAcervo(b, 'ingresso', 1);
    for (const l of [
        w.cup.totals,
        w.cup.lastDispatch,
        w.court.influence,
        ...w.imperialHistory.map((h)=>h.totals)
    ])l.push(0);
    return i;
}
function recolheGovernadorMarcha(w, b, j) {
    if (!b.jobs.includes(j)) return;
    if (j.kind === 'hold' && j.rallyHost) {
        cancelRally(w, b);
        return;
    }
    b.jobs.splice(b.jobs.indexOf(j), 1);
    if (j.action === 'gather' && j.kind === 'hold') fecharColeta(w, b, j, 0);
    if (j.rally && j.kind === 'out') releaseRally(w, b, j.rally);
    if (j.partner) restorePartner(w, j);
}
function recolheGovernador(w, i) {
    const b = governors(w)[i];
    for (const j of b.jobs.slice())recolheGovernadorMarcha(w, b, j);
    b.jobs = [];
    tally(w);
    for (const post of [
        0,
        1,
        2
    ])if (postOwner(w.cup, post) === i) setPostOwner(w, post, garrisonJobs(w, post)[0]?.i ?? -1);
    const h = w.court.holders, cargo = h.indexOf(i);
    if (cargo === 0) h.fill(-1);
    else if (cargo > 0) h[cargo] = -1;
    syncCourt(w);
    for (const g of governors(w))for (const j of g.jobs.slice())if (g !== b && j.kind === 'hold' && j.action === 'assist' && same(j.p, b.base)) {
        g.jobs.splice(g.jobs.indexOf(j), 1);
        back(g, j, j.duration);
        g.v++;
    }
    if (b.region.clan >= 0) exitAlliance(w, i, 'deixou o reino');
    for (const a of Object.values(w.alliances?.list || {})){
        a.requests = a.requests.filter((k)=>k !== i);
        a.invites = a.invites.filter((k)=>k !== i);
    }
}
function desocupa(w, i) {
    const b = governors(w)[i];
    check(i >= REINO_FUNDADOR && b?.human, 'INVALID');
    const nome = b.perfil?.nome;
    recolheGovernador(w, i);
    registrarAcervo(b, 'encerramento', -1);
    registrarValor(b, 'carteira', 'encerramento', -b.carteira?.saldo);
    registrarValor(b, 'divida', 'encerramento', -b.carteira?.divida);
    registrarValor(b, 'merito', 'encerramento', -b.strategy.merit);
    b.strategy.merit = 0;
    if (nome) {
        const troca = (t)=>typeof t === 'string' ? (' ' + t + ' ').split(' ' + nome + ' ').join(' Antigo membro ').slice(1, -1) : t;
        for (const a of Object.values(w.alliances?.list || {}))a.history = a.history.map((h)=>({
                ...h,
                text: troca(h.text)
            }));
        for (const g of governors(w))if (g !== b && g.mail.some((m)=>m.who === nome)) {
            g.mail = g.mail.map((m)=>m.who === nome ? {
                    ...m,
                    who: 'Cidade abandonada'
                } : m);
            g.v++;
        }
    }
    for (const k of [
        'story',
        'perfil',
        'vip',
        'post',
        'carteira',
        'avisoEscudo',
        'cityName',
        'posto',
        'spy',
        'grudge',
        'goals'
    ])delete b[k];
    b.human = false;
    b.next = Number.MAX_SAFE_INTEGER;
    b.army = zero();
    b.hurt = zero();
    b.r = zero();
    b.pending = zero();
    b.stock = zero();
    b.held = names.map(()=>0);
    b.mail = [];
    b.ledger = [];
    b.fav = [];
    b.inventory = {};
    b.boost = 0;
    b.estates = estates();
    b.region.shield = Number.MAX_SAFE_INTEGER;
    b.v++;
}
const foraDoMapa = (i)=>[
        9999,
        i
    ];
const IA_NOMES = [
    'Aldebrando',
    'Berengário',
    'Clotário',
    'Dagoberto',
    'Ermengarda',
    'Fulgêncio',
    'Gisela',
    'Hildegarda',
    'Isolda',
    'Joscelino',
    'Leovigildo',
    'Matilde',
    'Norberto',
    'Odorico',
    'Petronila',
    'Ramiro',
    'Sigeberto',
    'Teodora',
    'Urraca',
    'Valdemar',
    'Witiza',
    'Ximena',
    'Ataulfo',
    'Brunilda',
    'Constança',
    'Desidério',
    'Eurico',
    'Frederico',
    'Gontrano',
    'Hermínia'
];
const IA_ERROS = {
    TERRAIN: 'Esse terreno não recebe castelo.',
    OCCUPIED: 'Perto demais de outra cidade.',
    TERRITORY: 'Há um território de outra aliança ao lado.',
    REQUIREMENT: 'Os ermos exigem um castelo de nível mais alto.',
    LUGAR: 'Não há lugar livre com essas escolhas.',
    CHEIO: 'O limite de castelos de IA foi atingido.',
    NOME: 'Já existe um castelo com esse nome.'
};
const papelDe = (b, i)=>b.ia ? b.ia.perfil : (i % 4 + 4) % 4;
const noMapa = (b)=>!b.fora;
const iaNomeOk = (n)=>typeof n === 'string' && /^[\p{L}\p{N}][\p{L}\p{N} '-]{1,23}$/u.test(n) && !/\s\s|\s$/.test(n);
function validIa(b) {
    if (b.ia !== undefined && !(b.human === false && b.ia && iaNomeOk(b.ia.nome) && [
        0,
        1,
        2,
        3
    ].includes(b.ia.perfil) && Number.isSafeInteger(b.ia.criado) && b.ia.criado >= 0)) return false;
    if (b.fora === undefined) return b.casa === undefined;
    if (b.human || ![
        'desativado',
        'removido'
    ].includes(b.fora) || !(b.base[0] === 9999 && b.base[1] >= 0 && b.base[1] < RULES.reino.vagas) || b.jobs.length || b.estates.lands.length || b.region.clan !== -1) return false;
    return b.fora === 'desativado' ? !!b.ia && Array.isArray(b.casa) && b.casa.length === 2 && inRealm(b.casa) : b.casa === undefined && b.ia === undefined;
}
function soltaEndereco(w, b) {
    const p = b.base;
    for (const g of governors(w)){
        if (g === b) continue;
        let mexeu = false;
        for (const j of g.jobs.slice()){
            if (!j.p || j.kind === 'back' || !same(j.p, p) || j.action === 'capital' || !g.jobs.includes(j)) continue;
            mexeu = true;
            if (j.kind === 'hold' && j.rallyHost) {
                cancelRally(w, g);
                report(g, j, 'O alvo deixou o mapa · ataque conjunto desfeito');
                continue;
            }
            g.jobs.splice(g.jobs.indexOf(j), 1);
            if (j.action === 'wrally') releaseRally(w, g, j.rally);
            const volta = j.kind === 'hold' ? {
                ms: j.duration
            } : marchaRetirada(g, j);
            j.frac = j.kind === 'hold' ? 1 : marchProgress(j, g.t);
            back(g, j, volta.ms);
            if (volta.parte) j.parte = volta.parte;
            report(g, j, 'O alvo deixou o mapa · retorno');
        }
        for (const j of g.jobs)if (j.partner && same(j.partner, p)) {
            restorePartner(w, j);
            delete j.partner;
            j.assist = 0;
            mexeu = true;
        }
        if (g.estates.treaty && same(g.estates.treaty.p, p)) {
            g.estates.treaty = null;
            mexeu = true;
        }
        for (const k of [
            'grudge',
            'spy'
        ])if (g[k] && same(g[k].p, p)) {
            delete g[k];
            mexeu = true;
        }
        if (mexeu) g.v++;
    }
    if (w.offers) w.offers = w.offers.filter((o)=>!same(o.p, p));
}
const tropaFora = (l)=>l.reduce((n, j)=>j.p && j.a ? n.map((v, k)=>v + j.a[k]) : n, zero());
function iaLimpa(w, b) {
    const { v, id, seat, cup, court, human, pioneer, base } = b, limpo = initial(w.t);
    for (const k of Object.keys(b))delete b[k];
    Object.assign(b, limpo, {
        v,
        id,
        seat,
        cup,
        court,
        human,
        base,
        used: w.used
    }, pioneer ? {
        pioneer
    } : {});
    b.region.clan = -1;
}
function registrarPresencaIA(b, sinal) {
    if (!b.ia || b.fora) return;
    const evento = sinal > 0 ? 'ativacao' : 'retirada-mapa';
    const vetor = (a)=>a.map((v)=>v ? sinal * v : 0);
    if (flowWatcher) flowWatcher(vetor(b.r), evento, b.t, null, b, 'ia');
    if (stockWatcher && b.stock.some(Boolean)) stockWatcher(b, evento, vetor(b.stock), b.t);
    registrarAcervo(b, evento, sinal);
    registrarValor(b, 'merito', evento, sinal * b.strategy.merit);
}
function iaTira(w, i, guardar) {
    const b = governors(w)[i];
    check(b && !b.human && (b.ia || i < REINO_FUNDADOR), 'INVALID');
    if (!b.fora) {
        const emMarcha = tropaFora(b.jobs);
        soltaEndereco(w, b);
        recolheGovernador(w, i);
        b.army = b.army.map((v, k)=>v + emMarcha[k]);
        registrarPresencaIA(b, -1);
        b.estates = estates();
        b.casa = b.base;
        b.base = foraDoMapa(i);
    }
    if (!guardar) {
        delete b.casa;
        delete b.ia;
        if (i) iaLimpa(w, b);
        b.base = foraDoMapa(i);
        b.army = zero();
        b.r = zero();
        b.pending = zero();
        b.stock = zero();
    }
    b.next = Number.MAX_SAFE_INTEGER;
    b.region.shield = Number.MAX_SAFE_INTEGER;
    b.fora = guardar ? 'desativado' : 'removido';
    b.v++;
}
const iaRetrato = (w)=>{
    const r = w.cacadas?.retratos?.at(-1);
    if (r) retratoReino(w, r.t);
};
function iaAposenta(w) {
    let n = 0;
    governors(w).forEach((b, i)=>{
        if (i < REINO_FUNDADOR && !b.human && !b.ia && !b.fora) {
            iaTira(w, i, false);
            n++;
        }
    });
    if (n) iaRetrato(w);
    return n;
}
function iaLugar(w, b, provincia) {
    const r = RULES.reino.ingresso, todos = governors(w).filter((g)=>g !== b && noMapa(g)), n = governors(w).length;
    for(let k = 0; k < r.tentativas * 4; k++){
        const p = [
            hash(k, n + b.v, seed + 4201) % size,
            hash(n + b.v, k, seed + 5303) % size
        ];
        if (provincia >= 0 ? provinciaDe(p) !== provincia : !provinciaDe(p)) continue;
        if (cityBlock(w, b, p, 'aleatorio') || todos.some((g)=>cityGap(g.base, p) < r.folga)) continue;
        return p;
    }
    return null;
}
const IA_PORTE = [
    [
        1,
        .75
    ],
    [
        2,
        .6
    ],
    [
        3,
        .6
    ],
    [
        4,
        .8
    ],
    [
        5,
        .75
    ],
    [
        6,
        .6
    ],
    [
        7,
        .65
    ],
    [
        8,
        .85
    ],
    [
        9,
        .75
    ],
    [
        10,
        .7
    ],
    [
        11,
        .6
    ],
    [
        12,
        .95
    ],
    [
        14,
        .6
    ],
    [
        15,
        .7
    ]
];
function iaErgue(w, b, i, n) {
    const papel = papelDe(b, i);
    b.levels = names.map((_, k)=>+(k === 13));
    b.levels[0] = n;
    const poe = (k, v)=>{
        if (!castleLock(b, k)) b.levels[k] = Math.max(1, Math.min(n, Math.round(v)));
    };
    for (const [k, f] of IA_PORTE)if (k !== 11 && k !== 15 || papel > 1) poe(k, n * f);
    for (const t of [
        5,
        1,
        6,
        7
    ])slotsOf(t).slice(1, 1 + Math.floor(n / (t < 6 ? 3 : 6))).forEach((k)=>poe(k, n * .6));
    delete b.demolitionPeaks;
    delete b.agenda;
    b.tech = research.map(()=>0);
    for(let k = Math.round(n * n * .27); k > 0; k--){
        const r = nextResearch(b, i);
        if (r < 0) break;
        b.tech[r]++;
    }
    b.tier = [
        1,
        1,
        1,
        1
    ].map((_, u)=>b.levels[schools[u]] ? Math.max(1, Math.min(MAX_TIER, Math.floor(n / 4.5))) : 1);
    b.army = zero();
    b.hurt = zero();
    b.traps = 0;
    const alvo = armyGoal(b, i), peso = [
        .42,
        .25,
        .23,
        papel > 1 ? .1 : 0
    ].map((v, u)=>b.levels[schools[u]] ? v : 0), soma = sum(peso) || 1;
    b.army = peso.map((v)=>Math.floor(alvo * v / soma));
    b.r = [
        160,
        160,
        110,
        30
    ].map((v)=>Math.min(cap(b), v * n * n));
    b.stock = zero();
    b.pending = zero();
    b.held = names.map(()=>0);
    b.region.breach = 0;
    b.lordXP = legacyLordXP(b);
}
const iaTodos = (w)=>governors(w).map((b, i)=>({
            b,
            i
        })).filter((x)=>x.b.ia);
const iaNomeLivre = (w, nome, menos)=>!iaTodos(w).some((x)=>x.b !== menos && x.b.ia.nome.toLowerCase() === nome.toLowerCase());
function iaNomeNovo(w) {
    for(let volta = 1;; volta++)for (const n of IA_NOMES){
        const nome = volta > 1 ? n + ' ' + volta : n;
        if (iaNomeLivre(w, nome)) return nome;
    }
}
function iaPousa(w, b, { provincia = -1, p }) {
    if (p) {
        const m = cityBlock(w, b, p, 'aleatorio');
        check(!m, m);
        b.base = p.slice();
    } else {
        const l = iaLugar(w, b, provincia);
        check(l, 'LUGAR');
        b.base = l;
    }
}
function iaCria(w, { nivel, perfil, nome, provincia, p }) {
    check(iaTodos(w).length < RULES.reino.castelosIa, 'CHEIO');
    let i = w.bots.findIndex((b)=>b.fora === 'removido') + 1;
    const novo = !i;
    if (novo) {
        i = w.bots.length + 1;
        check(lugaresOk(i + 1), 'CHEIO');
    }
    const antes = novo ? null : w.bots[i - 1], b = initial(w.t);
    b.human = false;
    b.seat = i - 1;
    b.v = (antes?.v || 0) + 1;
    b.id = antes?.id || 0;
    b.base = foraDoMapa(i);
    b.region.clan = -1;
    b.region.shield = 0;
    b.boost = 0;
    if (w.pioneer) b.pioneer = true;
    if (nome) check(iaNomeLivre(w, nome), 'NOME');
    b.ia = {
        nome: nome || iaNomeNovo(w),
        perfil: perfil ?? i % 4,
        criado: w.t
    };
    b.cup = season(b.t, w.cup.totals.length);
    if (novo) {
        w.bots.push(b);
        for (const l of [
            w.cup.totals,
            w.cup.lastDispatch,
            w.court.influence,
            ...w.imperialHistory.map((h)=>h.totals)
        ])l.push(0);
    } else {
        w.bots[i - 1] = b;
        w.cup.totals[i] = 0;
        w.cup.lastDispatch[i] = 0;
        w.court.influence[i] = 0;
        for (const c of [
            w.cup.entries,
            w.cup.attempts
        ])for(let k = c.length; k--;)if (c[k] === i) c.splice(k, 1);
    }
    iaErgue(w, b, i - 1, nivel);
    iaPousa(w, b, {
        provincia,
        p
    });
    iaAcorda(w, b, i);
    registrarPresencaIA(b, 1);
    return i;
}
function iaChama(w, b) {
    const l = b.jobs.filter((j)=>j.p && j.action !== 'capital'), t = tropaFora(l);
    for (const j of l)recolheGovernadorMarcha(w, b, j);
    b.jobs = b.jobs.filter((j)=>!l.includes(j));
    b.army = b.army.map((v, k)=>v + t[k]);
}
const iaAcorda = (w, b, i)=>{
    b.next = w.t + (1 + i % 30) * 30000;
    b.region.shield = 0;
};
function iaOrdem(w, d) {
    const feitos = [], alvo = (i)=>{
        const b = governors(w)[i];
        check(b?.ia, 'INVALID');
        return b;
    };
    if (d.acao === 'criar') for(let k = 0; k < d.quantidade; k++)feitos.push(iaCria(w, {
        ...d,
        nivel: d.nivel + (d.nivelAte > d.nivel ? hash(k, w.bots.length, w.t % 9973) % (d.nivelAte - d.nivel + 1) : 0)
    }));
    else for (const i of d.alvos){
        const b = alvo(i);
        if (d.acao === 'remover') iaTira(w, i, false);
        else if (d.acao === 'desativar') {
            if (b.fora) continue;
            iaTira(w, i, true);
        } else if (d.acao === 'ativar') {
            if (!b.fora) continue;
            const casa = b.casa;
            delete b.fora;
            delete b.casa;
            iaPousa(w, b, cityBlock(w, b, casa, 'aleatorio') ? {
                provincia: provinciaDe(casa) || -1
            } : {
                p: casa
            });
            iaAcorda(w, b, i);
            registrarPresencaIA(b, 1);
            b.v++;
        } else if (d.acao === 'mover') {
            if (b.fora) {
                const f = b.fora;
                b.casa = (iaPousa(w, b, d), b.base);
                b.base = foraDoMapa(i);
                b.fora = f;
            } else {
                const de = b.base;
                iaPousa(w, b, d);
                const p = b.base;
                b.base = de;
                iaChama(w, b);
                relocateCity(w, b, p);
            }
            b.v++;
        } else if (d.acao === 'configurar') {
            if (d.nome !== undefined) {
                check(iaNomeLivre(w, d.nome, b), 'NOME');
                b.ia = {
                    ...b.ia,
                    nome: d.nome
                };
            }
            if (d.perfil !== undefined) b.ia = {
                ...b.ia,
                perfil: d.perfil
            };
            if (d.nivel !== undefined && d.nivel !== b.levels[0]) {
                const { ia, fora, casa } = b, base = b.base;
                if (!fora) iaTira(w, i, true);
                iaLimpa(w, b);
                b.ia = ia;
                b.base = base;
                if (fora) {
                    b.fora = fora;
                    b.casa = casa;
                    b.next = Number.MAX_SAFE_INTEGER;
                } else iaAcorda(w, b, i);
                iaErgue(w, b, i - 1, d.nivel);
                registrarPresencaIA(b, 1);
            }
            b.v++;
        } else check(false, 'INVALID');
        feitos.push(i);
    }
    if (feitos.length) iaRetrato(w);
    return feitos;
}
const iaFicha = (w, i)=>{
    const b = governors(w)[i], p = b.casa || b.base;
    return {
        i,
        nome: b.ia.nome,
        perfil: b.ia.perfil,
        castelo: b.levels[0],
        p: p.slice(),
        provincia: provinciaDe(p),
        ativo: !b.fora,
        poder: power(b),
        tropas: sum(b.army),
        marchas: b.jobs.filter((j)=>j.p).length,
        fortes: b.estates.lands.length,
        criado: b.ia.criado
    };
};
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
function toEntities(state, copiar = true) {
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
    return copiar ? structuredClone(out) : out;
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
    const lugares = reino.cup?.totals?.length;
    check(lugaresOk(lugares) && governantes.length === lugares && Array.from({
        length: lugares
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
        base: home.slice(),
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
    return l ? storageAt(l) : 0;
}
const cap = (s)=>1e12, beds = (s)=>Math.floor(slotsOf(3).reduce((a, i)=>a + HOSPITAL_BEDS * (s.levels[i] || 0), 0) * (1 + RULES.maestria.leitosPorNivel * (s.tech?.[14] || 0) + estudo(s, 'leitos'))), rate10 = (s, i)=>Math.round(baseRate(s, i) * 10 * (1 + modifierSum(s, 'producao', {
        k: i
    }))), rate = (s, i)=>rate10(s, i) / 10;
const hoursStored = (s)=>BALANCE.hoursStored * (1 + estudo(s, 'acumulo'));
function produceCap(s, i) {
    return Math.floor(rate(s, i) * hoursStored(s));
}
const HOURU = 3600000;
function unitRate10(s, i) {
    return unitRate(typeOf(i), s.levels[i] || 0) * 10 * (1 + modifierSum(s, 'producao', {
        k: PRODUCES[typeOf(i)]
    }));
}
function unitCap(s, i) {
    return Math.floor(HOURU * unitRate10(s, i) * hoursStored(s) / 10);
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
            } else if (s.held[i]) s.held[i] = 0;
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
    if (end - s.t > day) {
        const janela = Math.max(1, Math.floor(Number.MAX_SAFE_INTEGER / 2 / Math.max(1000000, upkeepPerHour(s))));
        while(end - s.t > janela)acumularLotes(s, s.t + janela);
    }
    acumularLotes(s, end);
    syncActivity(s);
    syncStrategy(s);
}
function acumularLotes(s, end) {
    const elapsed = Math.max(0, end - s.t), inicio = s.start || 0;
    balanceHeld(s);
    const geral = 1 + modifierSum(s, 'producao'), horas = hoursStored(s);
    const rates = RATE_SCRATCH;
    const anterior = stockWatcher && elapsed ? s.stock.slice() : null;
    let sustento = 0;
    for(let k = 0; k < 4; k++){
        const units = PRODUCER_SLOTS[k], e = ESTUDO_RECURSO[k], bonus = geral + (s.tech[e.i] || 0) * e.v;
        let fator = 1;
        if (k === 1) {
            let gross = 0;
            for(let n = 0; n < units.length; n++){
                const i = units[n], l = s.levels[i], v = l > 0 ? SLOT_RATES[i][l] * bonus : 0;
                rates[n] = v;
                gross += v;
            }
            const consumo = upkeepPerHour(s), net = gross - 10 * consumo;
            sustento = consumo * elapsed;
            if (net < 0) {
                const ritmo = gross / 10, inteiro = Math.floor(ritmo), fracao = ritmo - inteiro;
                const produzido = inteiro * elapsed + (Math.floor(fracao * (end - inicio)) - Math.floor(fracao * (s.t - inicio)));
                const need = sustento - produzido, taken = Math.min(s.stock[k], need);
                const rest = need - taken + (s.foodCarry || 0);
                s.foodCarry = rest % HOURU;
                const piso = Math.min(reserve(s), SAFRA.reservaHoras * consumo, s.r[1]);
                const debito = Math.min(s.r[1] - piso, Math.floor(rest / HOURU));
                s.r[1] -= debito;
                if (debito && flowWatcher) flowWatcher([
                    0,
                    -debito,
                    0,
                    0
                ], 'Manutenção militar', end, null, s, origemFluxo(s));
                let falta = taken;
                for(let n = 0; n < units.length && falta > 0; n++){
                    const i = units[n], v = Math.min(s.held[i], falta);
                    s.held[i] -= v;
                    falta -= v;
                }
                s.stock[k] -= taken;
                sustento = produzido + taken;
                continue;
            }
            if (!(net > 0)) continue;
            fator = net / gross;
        }
        for(let n = 0; n < units.length; n++){
            const i = units[n], l = s.levels[i];
            if (!l) continue;
            const taxa = k === 1 ? rates[n] : SLOT_RATES[i][l] * bonus;
            const have = s.held[i], top = Math.floor(HOURU * taxa * horas / 10);
            if (have >= top) continue;
            const ritmo = taxa * fator / 10, next = Math.min(top, have + (elapsed ? Math.floor(ritmo * (end - inicio)) - Math.floor(ritmo * (s.t - inicio)) : 0));
            s.held[i] = next;
            s.stock[k] += next - have;
        }
    }
    if (anterior) {
        const emitido = s.stock.map((v, k)=>v - anterior[k]);
        emitido[1] += sustento;
        if (emitido.some(Boolean)) stockWatcher(s, 'producao', emitido, end);
        if (sustento) stockWatcher(s, 'sustento', [
            0,
            -sustento,
            0,
            0
        ], end);
        if (s.estates.lands.length) {
            const de = taxes(s, s.t), tributo = taxes(s, end).map((v, k)=>v - de[k]);
            if (tributo.some(Boolean)) stockWatcher(s, 'tributo', tributo, end);
        }
    }
    s.t = end;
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
    const horas = RULES.senhor.aceleracaoInicial[n - 1] ?? n;
    return {
        wood500: n * n,
        food500: n * n,
        stone250: n * n,
        iron125: n * n,
        ...horas >= 1 ? {
            speed3600: Math.floor(horas)
        } : {},
        ...horas % 1 ? {
            speed300: Math.round(horas % 1 * 12)
        } : {},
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
    const paga = 1 - estudo(s, 'custoCura');
    return c.map((v)=>Math.max(0, Math.ceil(v * paga - 1e-9)));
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
    if (!s) return {
        cost: [
            0,
            n * 4,
            0,
            0
        ],
        sec: n * 2
    };
    let faltam = n, treino = 0;
    for(let i = 0; i < 4 && faltam; i++){
        const qtd = Math.min(faltam, s.hurt[i]);
        faltam -= qtd;
        if (qtd) treino += train(s, i, qtd).sec;
    }
    const teto = faltam ? 2 * n : Math.max(1, Math.floor(treino * SAFRA.curaMax));
    return {
        cost: healCost(s, n),
        sec: Math.min(teto, modifierTime(s, 'heal', n * 2))
    };
}
function liquidoHora(s, i) {
    return rate(s, i) - (i === 1 ? upkeepPerHour(s) : 0);
}
function stockFullHours(s, i) {
    const r = liquidoHora(s, i);
    if (r <= 0) return Infinity;
    const fator = r / rate(s, i);
    let falta = 0;
    for (const j of PRODUCER_SLOTS[i])if (s.levels[j]) {
        const porHora = unitRate10(s, j) * fator / 10;
        if (porHora > 0) falta = Math.max(falta, (unitCap(s, j) - s.held[j]) / HOURU / porHora);
    }
    return falta;
}
function funding(s, c) {
    const missing = c.map((v, k)=>Math.max(0, v - s.r[k]));
    const available = c.map((v, k)=>Math.floor(s.stock[k] / 3600000) + s.pending[k]);
    const remaining = missing.map((v, k)=>Math.max(0, v - available[k]));
    const hours = c.map((v, k)=>{
        if (!missing[k]) return 0;
        if (v > limiteLocal(s, k)) return Infinity;
        const taxa = liquidoHora(s, k);
        return remaining[k] === 0 ? 0 : taxa > 0 ? remaining[k] / taxa : Infinity;
    });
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
    return Math.max(0, Math.min(Math.floor(s.stock[i] / 3600000), espacoLocal(s, i)));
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
        cost: estudoReduz(s, 'custoObra', d.cost),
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
    const l = s.levels[8];
    if (i >= 16) {
        const e = ACADEMIA[i];
        return l < e.academia || s.levels[0] < (e.castelo || 1) ? 0 : Math.min(e.maximo, 1 + Math.floor((l - e.academia) / (e.passo || 1)));
    }
    if (i >= 10) {
        const req = RULES.maestria.requisitos[i - 10];
        return l < req ? 0 : Math.min(10, l - req + 1);
    }
    if (i >= 3) return Math.min(10, Math.floor(l / (i === 5 ? 3 : 2)));
    return i === 0 ? l >= 5 ? 2 + Math.floor(Math.max(0, l - 10) / 5) : Math.min(1, l) : l;
}
function marcosCastelo(n) {
    const estudos = (nivel)=>({
            levels: {
                0: nivel,
                8: nivel >= UNLOCKS[8].nivel ? nivel : 0
            }
        });
    const antes = estudos(n - 1), depois = estudos(n);
    return [
        ...ACADEMIA.filter((_, i)=>!researchLimit(antes, i) && researchLimit(depois, i) > 0).map((e)=>e.nome),
        ...CACA_IDS.filter((e)=>Math.max(CACA.castelo, cacaEspecie(e).castelo) === n).map(cacaNome)
    ];
}
function techPlan(s, i) {
    const rank = s.tech[i], preco = (c)=>estudoReduz(s, 'custoPesquisa', payable(s, c.map((v)=>Math.round(v))));
    if (i >= 16) {
        const e = ACADEMIA[i], f = ESTUDO_FAIXAS[e.faixa], m = f.cresce ** rank;
        return {
            cost: preco(f.custo.map((v, k)=>v * m * (e.peso?.[k] ?? 1))),
            sec: royalTime(s, 'tech', Math.round(f.segundos * f.cresceTempo ** rank)),
            storage: 0
        };
    }
    if (i >= 10) {
        const m = RULES.maestria, f = m.crescimento ** rank;
        return {
            cost: preco(m.custoBase.map((v)=>v * f)),
            sec: royalTime(s, 'tech', m.tempoBase + m.tempoPasso * rank),
            storage: 0
        };
    }
    const { base, cresce, segundos, passo } = SAFRA.estudo, ultimo = segundos.length - 1;
    if (!s.pioneer && rank <= ultimo) return {
        cost: preco(base),
        storage: 0,
        sec: royalTime(s, 'tech', 24)
    };
    const factor = rank <= ultimo ? cresce ** rank : cresce ** ultimo * lateFactor(rank);
    const sec = rank <= ultimo ? segundos[rank] : segundos[ultimo] + (rank - ultimo) * passo;
    return {
        cost: preco(base.map((v)=>v * factor)),
        sec: royalTime(s, 'tech', sec),
        storage: 0
    };
}
function rallyDelay(s) {
    return Math.max(3, 15 - 2 * s.levels[15]);
}
const TRAIN_COST = SAFRA.treino;
function train(s, u, n) {
    return {
        cost: payable(s, TRAIN_COST[u]).map((v)=>Math.round(v * n * tierPrice(tierOf(s, u)) * (1 - estudo(s, 'custoTreino')))),
        sec: royalTime(s, 'train', Math.ceil(n * (2 + u) * tierPrice(tierOf(s, u)) * (1 + Math.max(0, s.levels[0] - 5) * .5) / ((1 + .2 * (s.levels[schools[u]] - 1)) * (1 + tentBonus(s)[1]))))
    };
}
function check(ok, code = 'INVALID') {
    if (!ok) throw Error(code);
}
let flowWatcher = null;
let stockWatcher = null;
let marchWatcher = null;
let itemWatcher = null;
let valueWatcher = null;
let escopoEconomico = '';
function comOrigem(origem, executar) {
    const anterior = escopoEconomico;
    escopoEconomico = anterior || origem;
    try {
        return executar();
    } finally{
        escopoEconomico = anterior;
    }
}
const cidadeIA = (b)=>!b.human && (!!b.ia || b.seat >= 0);
function origemFluxo(b) {
    if (escopoEconomico) return escopoEconomico;
    if (cidadeIA(b)) return 'ia';
    if (Array.isArray(b.audit) && b.audit.some((x)=>x?.target === 0)) return 'administracao';
    const c = b.carteira;
    if (c?.ambiente === 'ensaio' && c.seq && Object.keys(c.pedidos || {}).length) return 'ensaio';
    return 'organica';
}
function watchFlows(f, estoques = null, marchas = null, itens = null, valores = null) {
    flowWatcher = f;
    stockWatcher = estoques && ((b, evento, d, t)=>estoques(b, evento, d, t, origemFluxo(b)));
    marchWatcher = marchas && ((b, j, evento, d)=>marchas(b, j, evento, d, j.saqueIA ? 'ia' : origemFluxo(b)));
    itemWatcher = itens && ((b, conta, evento, id, n)=>itens(b, conta, evento, id, n, origemFluxo(b)));
    valueWatcher = valores && ((b, conta, evento, d, ator = b)=>valores(b, conta, evento, d, origemFluxo(ator)));
}
function registrarValor(b, conta, evento, n) {
    if (valueWatcher && n) valueWatcher(b, conta, evento, [
        n,
        0,
        0,
        0
    ]);
}
function posicaoValores(cidades, casas) {
    const agregar = (a, n)=>Number.isSafeInteger(a + n) ? a + n : String(BigInt(a) + BigInt(n));
    const saldos = {
        carteira: 0,
        divida: 0,
        merito: 0,
        fundo: zero()
    };
    for (const b of cidades){
        saldos.carteira = agregar(saldos.carteira, b.carteira?.saldo || 0);
        saldos.divida = agregar(saldos.divida, b.carteira?.divida || 0);
        saldos.merito = agregar(saldos.merito, b.strategy?.merit || 0);
    }
    for (const a of casas)a.fundo?.forEach((v, k)=>saldos.fundo[k] = agregar(saldos.fundo[k], v));
    return saldos;
}
function cargasMarcha(j) {
    const partes = [];
    const incluir = (tipo, d)=>{
        if (d && d.some(Boolean)) partes.push({
            tipo,
            d: d.slice()
        });
    };
    incluir('caravana', j.load);
    incluir('aliado', j.allyLoot);
    if (j.action === 'gather') {
        const reserva = j.kind === 'hold';
        if (!reserva && j.venceu && j.saque === undefined) {
            incluir('mista-antiga', j.loot);
        } else {
            const local = j.loot?.slice() || zero();
            if (j.saque) {
                const k = tile(j.p).k, saque = zero();
                saque[k] = reserva ? j.saque : Math.min(j.saque, local[k]);
                if (!reserva) local[k] -= saque[k];
                incluir('saque-ponto', saque);
            }
            incluir(reserva ? 'reserva' : 'coleta', local);
        }
    } else {
        const tipo = j.alvo ? 'cacada' : j.ponto ? 'saque-ponto' : j.action === 'raid' ? 'saque-cidade' : j.action === 'wrally' || j.rally ? 'saque-conjunto' : 'pve';
        incluir(tipo, j.loot);
    }
    return partes;
}
function posicaoMarchas(cidades) {
    const cargas = {}, reforcos = {
        out: zero(),
        hold: zero(),
        back: zero(),
        feridos: zero()
    };
    for (const b of cidades)for (const j of b.jobs){
        if (!j.p) continue;
        for (const { tipo, d } of cargasMarcha(j)){
            const saldo = cargas[tipo] ??= zero();
            d.forEach((v, k)=>saldo[k] += v);
        }
        if (j.action === 'assist') {
            j.a.forEach((v, k)=>reforcos[j.kind][k] += v);
            j.wounds?.forEach((v, k)=>reforcos.feridos[k] += v);
        }
    }
    return {
        cargas,
        reforcos
    };
}
function registrarCargas(b, j, fase, sinal) {
    if (!marchWatcher) return;
    for (const { tipo, d } of cargasMarcha(j)){
        if (tipo === 'caravana' && fase === 'volta') continue;
        marchWatcher(b, j, fase + '/' + tipo, sinal === 1 ? d : d.map((v)=>v ? -v : 0));
    }
}
function retiradaEstoque(s, origem, d) {
    if (stockWatcher) stockWatcher(s, origem, d.map((v)=>-v * HOURU), s.t);
}
function custoFila(j) {
    const agendada = j.agendada || j.alvo !== undefined && j.kind === undefined;
    const classe = agendada ? 'agenda' : j.demolition ? 'demolicao' : [
        'build',
        'tech',
        'train',
        'heal',
        'trap',
        'forge'
    ].includes(j.kind) ? j.kind : 'legado';
    const id = Number.isSafeInteger(j.pedido) ? j.pedido : j.id;
    return {
        classe,
        origem: id,
        ...j.mats ? {
            material: {
                id: j.mats.id,
                n: j.mats.n
            }
        } : {}
    };
}
function devolverCusto(s, j, taxa, motivo, evento) {
    const recebido = j.cost.map((v)=>Math.floor(v * taxa));
    const custo = {
        ...custoFila(j),
        evento,
        pago: j.cost.slice(),
        restituido: recebido
    };
    credit(s, recebido, motivo, custo);
}
function book(s, d, cause, custo = null) {
    if (d.some((v)=>Object.is(v, -0))) d = d.map((v)=>v === 0 ? 0 : v);
    s.r = s.r.map((v, i)=>v + d[i]);
    const linha = {
        t: s.t,
        d,
        cause
    };
    const origem = origemFluxo(s);
    if (origem !== 'organica') linha.origem = origem;
    if (custo) linha.custo = {
        evento: 'pagamento',
        ...custo
    };
    s.ledger.push(linha);
    if (flowWatcher) flowWatcher(d, cause, s.t, linha.custo, s, origem);
}
function credit(s, d, cause, custo = null) {
    const a = d.map((v, i)=>Math.min(v, Math.max(0, cap(s) - s.r[i])));
    const sobra = d.map((v, i)=>v - a[i]);
    if (sobra.some(Boolean)) moverReserva(s, sobra, 'excedente');
    book(s, a, cause, custo);
}
function moverReserva(s, d, evento) {
    const saldo = s.pending.map((v, k)=>v + d[k]);
    check(saldo.every((v)=>Number.isSafeInteger(v) && v >= 0), 'ITEM_LIMIT');
    s.pending = saldo;
    if (itemWatcher) itemWatcher(s, 'reserva', evento, null, d);
}
function guard(p, quem = null) {
    let a = tile(p);
    return postoFacil(quem, p) ? [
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
function copiaRelato(x) {
    if (x === null || typeof x !== 'object') return x;
    if (Array.isArray(x)) return x.map(copiaRelato);
    const r = {
        ...x
    };
    for (const k of Object.keys(r))if (typeof r[k] === 'object') r[k] = copiaRelato(r[k]);
    return r;
}
function report(s, j, title) {
    s.mail.unshift({
        title,
        t: s.t,
        ...copiaRelato(j)
    });
}
function back(s, j, ms) {
    j.kind = 'back';
    registrarCargas(s, j, 'volta', 1);
    delete j.motionAt;
    delete j.motionFraction;
    delete j.travelDuration;
    delete j.parte;
    delete j.voltaMs;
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
        if (!rebuilt && !s.levels[i] && (i === 1 || i === 5 && s.pioneer)) {
            const k = PRODUCES[i], v = (i === 1 ? 60 : RULES.historia.comidaPrimeiraFazenda) * HOURU;
            s.stock[k] += v;
            if (stockWatcher) {
                const entrada = zero();
                entrada[k] = v;
                stockWatcher(s, 'estreia', entrada, s.t);
            }
        }
        s.levels[i]++;
        if (!rebuilt) {
            addLordXP(s, buildXP(i, s.levels[i]));
            recordActivity(s, 1, 1);
            bump(s, 'obras', 1);
            if (!i) conselhoMarco(s, 'castelo', 0);
        }
        if (!i && regiaoDoNivel(s.levels[0])) abreRegioes(s);
    }
    if (kind === 'tech') {
        if (i === ESTUDO_UNICO.tributos.i && s.estates.lands.length) accrue(s, s.t);
        s.tech[i]++;
        addLordXP(s, researchXP(s.tech[i]));
        recordActivity(s, 3, 1);
        bump(s, 'pesquisa', 1);
        conselhoMarco(s, 'estudo', i);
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
            back(s, j, voltaDe(j));
            report(s, j, 'Distrito imperial · retirada segura');
            return;
        }
        if (tile(p).k < 4 && (j.action === 'attack' || j.action === 'scout' && pontoOcupado(w, p))) {
            disputaPonto(w, s, j);
            return;
        }
        let special = postoFacil(s, p), target = tile(p), title = 'Exploração concluída', ms = voltaDe(j);
        j.loot = zero();
        j.wounds = zero();
        j.loss = zero();
        j.original = a.slice();
        j.guard = target.k === 5 ? fortGuard(w, p) : challengeGuard(p, j.challenge || 0, s);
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
        registrarCargas(s, j, 'entrega', -1);
        j.a.forEach((n, k)=>{
            s.army[k] += n;
            s.hurt[k] += j.wounds?.[k] || 0;
        });
        if (j.partner) restorePartner(w, j);
        if (j.load) credit(s, j.load, 'Mercado · devolução');
        if (j.action === 'gather') bump(s, 'coleta', sum(j.loot || zero()));
        if (j.alvo && j.gasto) s.region.xp[officers.indexOf(j.q)] = Math.min(Number.MAX_SAFE_INTEGER, s.region.xp[officers.indexOf(j.q)] + Math.round(j.gasto * CACA.xpComandantePorVigor * (j.battle?.win ? 1 : .5)));
        else if (j.battle || sum(j.loot || zero())) s.region.xp[officers.indexOf(j.q)] = Math.min(Number.MAX_SAFE_INTEGER, s.region.xp[officers.indexOf(j.q)] + (j.battle?.win ? 10 : 5));
        if (j.loot) {
            if (j.saqueIA) comOrigem('ia', ()=>credit(s, j.loot, 'Retorno'));
            else credit(s, j.loot, 'Retorno');
        }
        if (j.frac === undefined && (j.guard || j.battle || sum(j.loot || zero())) && j.action !== 'assist') {
            recordActivity(s, 4, 1);
            if (j.battle?.win || j.venceu) recordActivity(s, 5, 1);
            if (j.action === 'gather' && sum(j.loot || zero())) recordActivity(s, 7, sum(j.loot));
        }
        if (j.battle?.win && !j.alvo && itemCount(s, 'xp20') < itemLimit) modifyItem(s, 'xp20', 1);
        challengeReward(s, j);
        if (same(p, primeiroPosto(s)) && j.battle?.win) s.returned = true;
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
function act(s, type, payload, w = s, provaChat = false) {
    check(payload && typeof payload === 'object', 'INVALID');
    let { i, n, a, p, action, confirm, officer, lot, item, formation = 0, challenge = 0, post = 0 } = payload;
    check(i === undefined || Number.isSafeInteger(i));
    if (p !== undefined) check(Array.isArray(p) && p.length === 2 && p.every((k)=>Number.isInteger(k) && k >= 0 && k < size));
    if (type === 'march') check(Array.isArray(a) && Array.isArray(p));
    if (type === 'redirect') check(Array.isArray(p));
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
        const j = {
            kind,
            q,
            i,
            cost,
            id: ++s.id,
            start: s.t,
            end: s.t + 1000 * sec,
            ...extra
        };
        book(s, cost.map((v)=>-v), kind, kind === 'out' ? null : custoFila(j));
        s.jobs.push(j);
    }
    switch(type){
        case 'legado':
            legadoInveste(s, i);
            break;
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
            {
                buyAlliance(s, i, n);
                const compras = s.region.compras ??= [];
                compras.unshift({
                    t: s.t,
                    i,
                    n,
                    valor: n * allianceStore[i].price
                });
                if (compras.length > 12) compras.pop();
                break;
            }
        case 'royalAppoint':
            royalOrder(w, s, i, p, n);
            break;
        case 'capitalWithdraw':
            withdrawCapital(w, s);
            break;
        case 'useItem':
            applyItem(s, item, n, i, w, p, payload.perdaConfirmada);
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
        case 'allyCouncil':
        case 'allyAid':
            check(type === 'allyAid' === (payload.op === 'ajudar'), 'INVALID');
            ordemCasa(w, s, payload, provaChat);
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
                const onde = s.layout && !s.levels[i] ? lot === undefined ? suggestParcel(s, i) : lot : lot;
                if (!s.levels[i]) check(s.layout ? placeFit(s, i, onde) : i === 0 || i === 12 || lotRoom(s, i).cabe, 'PARCEL');
                add(type, q, d);
                if (s.layout && !s.levels[i]) s.layout[i] = onde;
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
                freeGasta(s, j);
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
                premiarAteLimite(s, m.item, m.qtd);
                credit(s, m.recursos, 'Meta do reino');
                break;
            }
        case 'promote':
            {
                const d = promotionPlan(s, i);
                check(n === d.tier, 'STALE_VERSION');
                check(!d.block, 'REQUIREMENT');
                check(d.cost.every((v, k)=>s.r[k] >= v), 'INSUFFICIENT_RESOURCES');
                book(s, d.cost.map((v)=>-v), 'Promoção de tropas', {
                    classe: 'promote'
                });
                s.tier[i] = d.next;
                break;
            }
        case 'specialize':
            {
                const d = branchPlan(s, i, n);
                check(!d.block, 'REQUIREMENT');
                check(d.cost.every((v, k)=>s.r[k] >= v), 'INSUFFICIENT_RESOURCES');
                book(s, d.cost.map((v)=>-v), 'Especialização de tropas', {
                    classe: 'specialize'
                });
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
                retiradaEstoque(s, 'retirada', gain);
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
                retiradaEstoque(s, 'retirada', d);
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
                    const volta = marchaRetirada(s, j);
                    j.frac = marchProgress(j, s.t);
                    back(s, j, volta.ms);
                    if (volta.parte) j.parte = volta.parte;
                    report(s, j, 'Retirada');
                    if (j.action === 'capital') cupEvent(w, 'recall', position(w, s));
                } else {
                    devolverCusto(s, j, ECONOMY.refundRate, 'Cancelamento', 'cancelamento');
                    if (j.kind === 'heal') j.a.forEach((v, k)=>s.hurt[k] += v);
                    if (j.kind === 'forge') devolverMateriais(s, j);
                }
                if (j.kind === 'build' && j.i === 13 && !s.levels[13]) ensureBeacon(s);
                if (j.kind === 'build') agendaAvanca(s);
                break;
            }
        case 'redirect':
            marchaDesvia(w, s, payload);
            break;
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
                let sec = marchSeconds(w, s, p, a, s.base, action);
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
                    premiarAteLimite(s, 'speed30', 1);
                    rewardItem(s);
                    credit(s, missionReward(s), 'Missão');
                    addLordXP(s, s.reward > 19 ? 100 : 40);
                }
                break;
            }
        case 'pending':
            {
                check(s.pending.some((v, k)=>v > 0 && s.r[k] < cap(s)), 'EMPTY');
                const d = s.pending.map((v, k)=>Math.min(v, Math.max(0, cap(s) - s.r[k])));
                moverReserva(s, d.map((v)=>v ? -v : 0), 'retirada');
                book(s, d, 'Carga');
                break;
            }
        case 'aid':
            {
                check(s.t >= s.aid);
                const d = aidPlan(s), troops = aidTroops(s);
                check(sum(d) > 0 || troops > 0, 'EMPTY');
                s.aid = s.t + ECONOMY.aidCooldownHours * 3600000;
                if (sum(d)) comOrigem('compensacao', ()=>credit(s, d, 'Socorro'));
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
        case 'loja':
            check(s === w || s.human, 'FORBIDDEN');
            lojaOrder(s, payload);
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
    if (s.perfil) diaGovernado(w, s);
    storySync(s);
    s.v++;
}
function missionReward(s, next = false) {
    const r = s.reward + (next ? 1 : 0), m = SAFRA.missoes;
    if (!s.pioneer) return m.classica.slice();
    return r <= m.ate ? m.inicial.slice() : m.capitulo.map((v)=>v * (r - m.ate + 1));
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
    retratoReino(s);
    return s;
}
function vizinhancaRival(x, y) {
    return pontosEntre(x - 7, y - 7, x + 7, y + 7).sort((a, b)=>a.p[0] - b.p[0] || a.p[1] - b.p[1]).map((q)=>({
            ...q,
            chave: String(q.p),
            dist: Math.hypot(q.p[0] - x, q.p[1] - y)
        }));
}
const terrenosRivais = new WeakMap();
function pontosRival(b) {
    const [x, y] = b.base, anterior = terrenosRivais.get(b);
    if (anterior && anterior.x === x && anterior.y === y) return anterior.pontos;
    const pontos = vizinhancaRival(x, y);
    terrenosRivais.set(b, {
        x,
        y,
        pontos
    });
    return pontos;
}
function turnBot(s, b, i, ativo = true) {
    const role = papelDe(b, i);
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
                        ...rate(b, 1) * .7 < armyCapacity(b) * ARMY_SHARE[personalityAt(papelDe(b, i)).nome] ? [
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
            let rank = [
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
            for (const k of rank)if (b.levels[k] < b.levels[0] && send('build', {
                i: k
            })) break;
        }
    }
    botCivic(b, send, i, faminto, reserveCost);
    const afford = (d)=>d.cost.every((v, k)=>v <= Math.max(0, b.r[k] - reserveCost[k]));
    if (b.levels[12] && !faminto && !b.jobs.some((j)=>j.q === 'trap')) {
        const n = Math.min(20, Math.floor(trapCapacity(b) * personalityAt(papelDe(b, i)).armadilhas) - b.traps);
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
        const x = personalityAt(papelDe(b, i)).ramos[u];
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
    let pick;
    for (const q of pontosRival(b)){
        const { p, k, l, chave, dist } = q;
        if (s.used[chave] > s.t) continue;
        let score;
        if (k === 5) {
            if (role !== 2 || b.estates.lands.length >= territoryLimit(b) || b.army[0] < l * 23 || !b.levels[3] || protectedFort(s, b, p) || !pveWorth(s, b, p, 5)) continue;
            score = dist - 10;
        } else {
            if (same(p, first) || k < 4 && estoqueJazida(s, chave, s.t, capacidadeTerreno(q)) < 100) continue;
            if (k === 4 && (role === 0 || role === 1 || l * 17 > b.army[0] || !b.levels[3] || !pveWorth(s, b, p, 4))) continue;
            score = dist + (k === 4 ? -6 : (b.r[k] + Math.floor(b.stock[k] / 3600000)) / cap(b) * 12 - (reserveCost[k] > b.r[k] ? 12 : 0)) + hash(p[0], p[1], Math.floor(s.t / 900000)) % 5;
        }
        if (!pick || score < pick.score) pick = {
            score,
            p,
            k
        };
    }
    if (pick) send('march', {
        a: b.levels[0] >= 5 ? botMarchArmy(b, .85) : [
            Math.min(b.army[0], 40 * b.levels[0]),
            0,
            0,
            0
        ],
        formation: b.levels[0] >= 5 ? activeFormation(botMarchArmy(b, .85), 1) : 0,
        p: pick.p.slice(),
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
    ][papelDe(b, i)], g = gearState(b);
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
const FILA_INTERNA = new Set([
    'build',
    'tech',
    'train',
    'heal',
    'trap',
    'forge'
]);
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
    const resumoChefes = t - s.t > RULES.mundo.chefesAusenciaMs && !s.human && !all.some((b)=>b.human || b.jobs.some((j)=>j.alvo || j.action === 'cacar' || j.action === 'wrally'));
    const reabrir = resumoChefes ? t - RULES.mundo.chefesHistoricoMs : 0;
    while(true){
        let bell = wakeCup(s, Math.min(t, presentAt + RULES.mundo.capitalRecuperacaoMs));
        if (sino < 0 || s.cacadas?.chefes !== chefes) {
            sino = chefeSino(s, t, reabrir);
            chefes = s.cacadas?.chefes;
        }
        let at = Math.min(bell, sino), turno = Infinity;
        const due = [];
        for(let i = 0; i < all.length; i++){
            const b = all[i], l = b.jobs;
            if (i && !b.human && b.next < turno) turno = b.next;
            if (turno < at) {
                at = turno;
                if (due.length) due.length = 0;
            }
            for(let k = 0; k < l.length; k++){
                const j = l[k];
                if (j.end < at) {
                    at = j.end;
                    if (due.length) due.length = 0;
                }
                if (j.end === at) due.push({
                    b,
                    j,
                    i
                });
            }
        }
        if (at > t) break;
        const interno = at !== bell && at !== sino && at !== turno && due.every((x)=>FILA_INTERNA.has(x.j.kind));
        if (interno) for (const x of due){
            accrueStock(x.b, at);
            if (x.b !== s) x.b.used = s.used;
        }
        else for (const b of all){
            accrueStock(b, at);
            if (b !== s) b.used = s.used;
        }
        if (at === bell) {
            if (!s.cup.done) settleCup(s);
            else {
                s.cup = season(at, all.length);
                s.v++;
            }
        }
        if (at === sino) {
            chefesAtualiza(s, at, reabrir);
            sino = -1;
        }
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
        for(let i = 0; i < bots.length; i++){
            const b = bots[i];
            if (interno && b.used !== s.used) continue;
            if (b.human) {
                b.used = {};
                continue;
            }
            if (b.next === at) {
                const passo = resumoChefes && RULES.mundo.repouso.find((f)=>at - presentAt <= f.ate).passo || catchUpStep(at - presentAt);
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
            if (b.mail.length > 3) b.mail.length = 3;
            if (b.ledger.length > 8) b.ledger = b.ledger.slice(-8);
        }
    }
    advance(s, t);
    if (clockCapital(s) >= cycle) {
        s.cup = season(s.start + Math.floor((t - s.start) / cycle) * cycle, all.length);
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
    retratoReino(s);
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
        else devolverCusto(s, a, 1, 'Agenda · obra devolvida', 'inviavel');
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
            agendada: true,
            pedido: a.id
        });
    }
    if (!agendaDe(s).length) delete s.agenda;
}
function agendaOrder(s, type, { i }) {
    if (type === 'agenda') {
        check(Number.isInteger(i) && i >= 0 && i < names.length, 'INVALID');
        const p = agendaPlano(s, i);
        check(!p.erro, p.erro);
        const a = {
            id: ++s.id,
            i,
            alvo: p.alvo,
            cost: p.cost
        };
        book(s, p.cost.map((v)=>-v), 'Obra agendada', custoFila(a));
        s.agenda = [
            ...agendaDe(s),
            a
        ];
    } else {
        const a = agendaDe(s).find((a)=>a.id === i);
        check(a, 'INVALID');
        s.agenda.splice(s.agenda.indexOf(a), 1);
        devolverCusto(s, a, ECONOMY.refundRate, 'Cancelamento', 'cancelamento');
    }
    agendaAvanca(s);
}
function pedidoValido(j, jobs) {
    return j.kind === 'build' && j.agendada === true && Number.isSafeInteger(j.pedido) && j.pedido > 0 && j.pedido < j.id && !jobs.some((x)=>x !== j && (x.id === j.pedido || x.pedido === j.pedido));
}
function validAgenda(s) {
    if (s.jobs?.some((j)=>j.pedido !== undefined && !pedidoValido(j, s.jobs))) return false;
    const nat = (n)=>Number.isSafeInteger(n) && n >= 0;
    return s.agenda === undefined || Array.isArray(s.agenda) && s.agenda.length > 0 && s.agenda.length <= RULES.obras.agenda + RULES.obras.agendaVip && new Set(s.agenda.map((a)=>a?.id)).size === s.agenda.length && Array.from(s.agenda).every((a)=>a && nat(a.id) && a.id <= s.id && !s.jobs.some((j)=>j.id === a.id || j.pedido === a.id) && Number.isInteger(a.i) && a.i >= 0 && a.i < names.length && Number.isInteger(a.alvo) && a.alvo > 1 && a.alvo <= MAX_LEVEL && Array.isArray(a.cost) && a.cost.length === 4 && Array.from(a.cost).every(nat));
}
function repairAgenda(s) {
    if (validAgenda(s)) return false;
    const vistos = new Set(s.jobs.flatMap((j)=>[
            j.id,
            j.pedido
        ]));
    for (const l of s.ledger)if (l.custo?.evento && l.custo.evento !== 'pagamento') vistos.add(l.custo.origem);
    if (Array.isArray(s.agenda)) for (const a of s.agenda){
        if (!isWholeList(a?.cost, 4) || !a.cost.every((v)=>v <= cap(s))) continue;
        const chave = Number.isSafeInteger(a.id) ? a.id : JSON.stringify([
            a.i,
            a.alvo,
            a.cost
        ]);
        if (vistos.has(chave)) continue;
        vistos.add(chave);
        const id = Number.isSafeInteger(a.id) && a.id >= 0 && a.id <= s.id ? a.id : ++s.id;
        devolverCusto(s, {
            id,
            agendada: true,
            cost: a.cost
        }, 1, 'Agenda · recuperação', 'recuperacao');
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
    if (!validCacaJob(j) || !validParte(j)) return false;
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
const point = (p)=>isWholeList(p, 2) && p[0] < size && p[1] < size;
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
    if (isWholeList(j.cost, 4) && j.cost.every((v)=>v <= cap(b))) {
        devolverCusto(b, j, 1, 'Fila · recuperação', 'recuperacao');
    }
    if (j.kind === 'heal') add('hurt', j.a, beds(b) + troops);
    if (j.kind === 'forge' && /^mat[1-5]$/.test(j.mats?.id) && count(j.mats.n) && j.mats.n <= RULES.equipamento.materiais) devolverMateriais(b, j);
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
    const contas = (o)=>o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).filter(([, v])=>count(v))) : {};
    if (b.stats !== undefined && !validStructures({
        region: {},
        stats: b.stats
    })) {
        b.stats = {
            ...contas(bk?.stats),
            ...contas(b.stats)
        };
        note('contadores');
    }
    if (b.daily !== undefined && (!b.daily || !validStructures({
        region: {},
        daily: b.daily
    }))) {
        delete b.daily;
        note('contratos do dia');
    }
    if (b.well !== undefined && (!b.well || !validStructures({
        region: {},
        well: b.well
    }))) {
        delete b.well;
        note('poço');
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
    if (!validaLegado(b)) {
        delete b.legado;
        delete b.remessas;
        if (bk && validaLegado(bk)) {
            if (bk.legado) b.legado = structuredClone(bk.legado);
            if (bk.remessas) b.remessas = structuredClone(bk.remessas);
        }
        note('legado');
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
    if (!mutiraoValido(region.mutirao, b.t)) {
        delete region.mutirao;
        note("mutirão");
    }
    if (region.given !== undefined && !count(region.given)) region.given = whole(region.given);
    for (const k of [
        'golpe',
        'queda',
        'reparo'
    ])if (region[k] !== undefined && !count(region[k])) delete region[k];
    const troca = (r)=>{
        try {
            return validStructures({
                region: r
            });
        } catch  {
            return false;
        }
    };
    if (region.trade !== undefined && !troca({
        trade: region.trade
    })) {
        delete region.trade;
        note('comércio');
    }
    if (region.market !== undefined && !troca({
        market: region.market
    })) {
        delete region.market;
        note('mercado');
    }
    region.talents = region.talents.map((v)=>Math.min(v, talentLimit(b)));
    region.breach = Math.min(region.breach, wallMax(b));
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
    for (const j of jobs)if (j.pedido !== undefined && !pedidoValido(j, jobs)) {
        delete j.pedido;
        note('referência da obra');
    }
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
function repairCup(b, notes, bot = true) {
    const lugares = bot ? REINO_FUNDADOR : b.bots.length + 1;
    let ok = false;
    try {
        ok = validImperial(b, bot) && cupShape(b.cup, bot ? b.cup.totals.length : lugares) && b.cup.start <= b.t;
    } catch  {}
    if (ok && towersShape(b.cup.towers, bot ? b.cup.totals.length : lugares)) return;
    const c = b.cup && typeof b.cup === 'object' ? b.cup : season(b.t, lugares), id = (i)=>Number.isInteger(i) && i >= 0 && i < lugares;
    c.start = Math.min(whole(c.start, b.t), b.t);
    c.entries = Array.isArray(c.entries) ? [
        ...new Set(c.entries.filter(id))
    ] : [];
    c.attempts = Array.isArray(c.attempts) ? c.attempts.filter((i)=>id(i) && c.entries.includes(i)) : [];
    c.totals = wholeList(c.totals, lugares);
    c.lastDispatch = wholeList(c.lastDispatch, lugares).map((v)=>Math.min(v, b.t));
    c.events = Array.isArray(c.events) ? c.events.filter((e)=>e && imperialEventTypes.includes(e.type) && id(e.actor) && (id(e.other) || e.other === -1) && count(e.t) && e.t >= c.start && e.t <= b.t && (e.post === undefined || e.post === 1 || e.post === 2)).slice(-40) : [];
    for (const k of [
        'owner',
        'winner'
    ])if (!(id(c[k]) || c[k] === -1)) c[k] = -1;
    if (!count(c.since)) c.since = whole(c.since);
    if (!towersShape(c.towers, lugares)) c.towers = towerState().map((t, p)=>({
            owner: Number.isInteger(c.towers?.[p]?.owner) && c.towers[p].owner >= -1 && c.towers[p].owner < lugares ? c.towers[p].owner : -1,
            since: whole(c.towers?.[p]?.since, c.since)
        }));
    b.cup = c;
    b.imperialHistory = Array.isArray(b.imperialHistory) ? b.imperialHistory.filter((h)=>h && count(h.start) && h.start <= b.t && (id(h.winner) || h.winner === -1) && Array.isArray(h.entries) && new Set(h.entries).size === h.entries.length && h.entries.every(id) && isWholeList(h.totals, lugares)).filter((h, i, all)=>all.findIndex((x)=>x.start === h.start) === i).slice(0, imperialHistoryLimit) : [];
    try {
        if (!validImperial(b, bot)) throw 0;
    } catch  {
        b.cup = season(b.t, lugares);
        b.imperialHistory = [];
    }
    notes.push('torneio');
}
const towersShape = (t, lugares = REINO_FUNDADOR)=>t === undefined || Array.isArray(t) && t.length === 2 && [
        0,
        1
    ].every((p)=>t[p] && count(t[p].since) && Number.isInteger(t[p].owner) && t[p].owner >= -1 && t[p].owner < lugares);
const cupShape = (c, lugares = REINO_FUNDADOR)=>!!c && count(c.start) && Array.isArray(c.entries) && Array.isArray(c.attempts) && isWholeList(c.totals, lugares) && [
        c.owner,
        c.winner,
        ...c.entries,
        ...c.attempts
    ].every((i)=>Number.isInteger(i) && i >= -1 && i < lugares);
function repairSave(original, backup = null) {
    return comOrigem('compensacao', ()=>repararPartida(original, backup));
}
function repararPartida(original, backup) {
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
        repairCup(w, notes, false);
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
        if (w.carteira !== undefined && !validCarteira(w.carteira)) {
            w.carteira = validCarteira(spare?.carteira) && spare.carteira.seq >= (w.carteira?.seq || 0) ? structuredClone(spare.carteira) : carteiraRepara(w, w.carteira);
            notes.push('carteira');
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
            delete b.carteira;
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
        valor: (s)=>Math.max(s.stats?.coroas || 0, (s.imperialHistory || []).filter((h)=>h.winner === 0).length),
        texto: ()=>'Vencer a disputa da capital'
    },
    disputas: {
        valor: (s)=>Math.max(s.stats?.copas || 0, (s.imperialHistory || []).filter((h)=>h.entries.includes(0)).length),
        texto: (n)=>'Participar de ' + n + ' disputas da capital'
    },
    colheita: {
        valor: (s)=>s.stats?.coleta || 0,
        texto: (n)=>'Trazer ' + n.toLocaleString('pt-BR') + ' recursos do mapa'
    },
    batalhas: {
        valor: (s)=>s.stats?.vitorias || 0,
        texto: (n)=>'Vencer ' + n + ' batalhas contra outros reinos'
    },
    defesas: {
        valor: (s)=>s.stats?.defesas || 0,
        texto: (n)=>'Repelir ' + n + ' ataques à sua cidade'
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
        texto: (n)=>'Ajudar a derrubar o Gigante de granito' + (n > 1 ? ' ' + n + ' vezes' : '')
    },
    reicinzas: {
        valor: (s)=>s.caca?.abates?.rei || 0,
        texto: ()=>'Ajudar a derrubar o Rei das Cinzas'
    },
    loja: {
        valor: ()=>0,
        texto: ()=>'À venda na Loja Real'
    },
    pacote: {
        valor: ()=>0,
        texto: (n)=>'Exclusivo do ' + (LOJA.pacotes[n - 1]?.nome || 'pacote')
    },
    territorios: {
        valor: (s)=>s.stats?.conquistas || 0,
        texto: (n)=>'Tomar ' + n + ' fortes'
    },
    dias: {
        valor: (s)=>s.stats?.dias || 0,
        texto: (n)=>'Governar em ' + n + ' dias diferentes'
    },
    lideranca: {
        valor: (s)=>s.stats?.lideranca || 0,
        texto: (n)=>'Liderar uma aliança por ' + n + ' dias'
    },
    comercio: {
        valor: (s)=>(s.stats?.comercio || 0) + (s.stats?.trocado || 0),
        texto: (n)=>'Negociar ' + n.toLocaleString('pt-BR') + ' recursos no Mercado'
    },
    producao: {
        valor: (s)=>[
                0,
                1,
                2,
                3
            ].reduce((n, k)=>n + producers(s, k).reduce((m, i)=>m + unitRate(typeOf(i), s.levels[i]), 0), 0),
        texto: (n)=>'Produzir ' + n.toLocaleString('pt-BR') + ' recursos por hora'
    },
    eventos: {
        valor: (s)=>Math.max(s.stats?.copas || 0, (s.imperialHistory || []).filter((h)=>h.entries.includes(0)).length) + (s.caca?.abates?.gigante || 0) + (s.caca?.abates?.rei || 0),
        texto: (n)=>'Participar de ' + n + ' disputas da capital ou quedas de chefe'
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
const perfilDaLoja = (grupo)=>LOJA_COSMETICOS.filter((c)=>c.grupo === grupo).map((c)=>{
        const k = LOJA.pacotes.findIndex((p)=>[
                p.cosmetico,
                p.extra
            ].some((x)=>x && x[0] === grupo && x[1] === c.id));
        return PERFIL_ITEM(c.id, c.nome, {
            raridade: c.raridade,
            arte: c.arte,
            texto: c.descricao,
            ...grupo === 'retratos' ? {
                personagem: 'x'
            } : {}
        }, k < 0 ? {
            tipo: 'loja',
            n: 1
        } : {
            tipo: 'pacote',
            n: k + 1
        });
    });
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
        }),
        ...perfilDaLoja('retratos')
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
        }),
        ...perfilDaLoja('simbolos')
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
        }),
        PERFIL_ITEM('muralha', 'Pedra e torre', {}, {
            tipo: 'muralha',
            n: 15
        }),
        PERFIL_ITEM('colheita', 'Sol da colheita', {}, {
            tipo: 'colheita',
            n: 500000
        }),
        PERFIL_ITEM('erudito', 'Lápis-lazúli', {}, {
            tipo: 'estudos',
            n: 100
        }),
        PERFIL_ITEM('cacador', 'Lobo de bronze', {}, {
            tipo: 'cacadas',
            n: 50
        }),
        PERFIL_ITEM('cidadela', 'Senhor da cidadela', {
            raridade: 'lendaria',
            merito: true
        }, {
            tipo: 'castelo',
            n: 30
        }),
        PERFIL_ITEM('campeao', 'Campeão das batalhas', {
            raridade: 'epica',
            merito: true
        }, {
            tipo: 'batalhas',
            n: 100
        }),
        PERFIL_ITEM('marcos', 'Marcos conquistados', {
            raridade: 'epica',
            merito: true
        }, {
            tipo: 'territorios',
            n: 20
        }),
        PERFIL_ITEM('auroras', 'Cem auroras', {
            raridade: 'epica',
            merito: true
        }, {
            tipo: 'dias',
            n: 100
        }),
        PERFIL_ITEM('arena', 'Veterano dos eventos', {
            raridade: 'epica',
            merito: true
        }, {
            tipo: 'eventos',
            n: 25
        }),
        PERFIL_ITEM('lider', 'Voz da aliança', {
            raridade: 'epica',
            merito: true
        }, {
            tipo: 'lideranca',
            n: 30
        }),
        PERFIL_ITEM('presas', 'Mestre das presas', {
            raridade: 'epica',
            merito: true
        }, {
            tipo: 'cacadas',
            n: 500
        }),
        PERFIL_ITEM('caravana', 'Roda de ouro', {
            raridade: 'epica',
            merito: true
        }, {
            tipo: 'comercio',
            n: 5000000
        }),
        PERFIL_ITEM('prosperidade', 'Terra farta', {
            raridade: 'epica',
            merito: true
        }, {
            tipo: 'producao',
            n: 150000
        }),
        PERFIL_ITEM('trono', 'Trono de ferro', {
            raridade: 'imperial',
            merito: true
        }, {
            tipo: 'capital',
            n: 3
        }),
        ...perfilDaLoja('molduras')
    ],
    cores_titulo: perfilDaLoja('cores_titulo'),
    fundos: perfilDaLoja('fundos'),
    marchas: perfilDaLoja('marchas'),
    chegadas: perfilDaLoja('chegadas'),
    luzes: perfilDaLoja('luzes'),
    portoes: perfilDaLoja('portoes'),
    pracas: perfilDaLoja('pracas'),
    estandartes_vivos: perfilDaLoja('estandartes_vivos'),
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
        PERFIL_ITEM('muralhas', '{Mestre|Mestra} das Muralhas', {
            arte: 'conquista_baluarte'
        }, {
            tipo: 'muralha',
            n: 20
        }),
        PERFIL_ITEM('colheitas', '{Senhor|Senhora} das Colheitas', {
            arte: 'item_food2500'
        }, {
            tipo: 'colheita',
            n: 1000000
        }),
        PERFIL_ITEM('gigantes', '{Caçador|Caçadora} de Gigantes', {
            arte: 'item_runa'
        }, {
            tipo: 'gigante',
            n: 5
        }),
        PERFIL_ITEM('estrategista', 'Estrategista do Reino', {
            arte: 'pesquisa_2'
        }, {
            tipo: 'batalhas',
            n: 50
        }),
        PERFIL_ITEM('guardiaocoroa', '{Guardião|Guardiã} da Coroa', {
            arte: 'gear_defensiva_5'
        }, {
            tipo: 'disputas',
            n: 5
        }),
        PERFIL_ITEM('erudito', '{Erudito|Erudita} Imperial', {
            arte: 'pesquisa_6'
        }, {
            tipo: 'estudos',
            n: 150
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
        }),
        PERFIL_ITEM('celeiro', 'Celeiro do vale', {
            arte: 'item_food2500'
        }, {
            tipo: 'colheita',
            n: 100000
        }),
        PERFIL_ITEM('escudo', 'Portão que não cede', {
            arte: 'medal_defesa'
        }, {
            tipo: 'defesas',
            n: 10
        }),
        PERFIL_ITEM('campeao', 'Dez campos vencidos', {
            arte: 'pesquisa_10'
        }, {
            tipo: 'batalhas',
            n: 10
        }),
        PERFIL_ITEM('biblioteca', 'Cinquenta estudos', {
            arte: 'pesquisa_6'
        }, {
            tipo: 'estudos',
            n: 50
        }),
        PERFIL_ITEM('sabedoria', 'Cem estudos', {
            arte: 'pesquisa_26'
        }, {
            tipo: 'estudos',
            n: 100
        }),
        PERFIL_ITEM('cidadela', 'Era da cidadela', {
            arte: 'capitulo_8'
        }, {
            tipo: 'castelo',
            n: 20
        }),
        PERFIL_ITEM('sede', 'Sede da coroa', {
            arte: 'capitulo_9'
        }, {
            tipo: 'castelo',
            n: 30
        }),
        PERFIL_ITEM('grandecacada', 'Duzentos rastros', {
            arte: 'medal_caca'
        }, {
            tipo: 'cacadas',
            n: 200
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
const VISUAL_CAMPOS = {
    marcha: 'marchas',
    chegada: 'chegadas',
    luz: 'luzes',
    portao: 'portoes',
    praca: 'pracas',
    corTitulo: 'cores_titulo',
    fundo: 'fundos',
    estandarte: 'estandartes_vivos'
};
const validVisual = (v)=>!!v && typeof v === 'object' && !Array.isArray(v) && Object.entries(v).every(([k, id])=>Object.hasOwn(VISUAL_CAMPOS, k) && !!perfilItem(VISUAL_CAMPOS[k], id));
const visualDe = (b)=>b?.perfil?.visual || b?.publico?.visual || {};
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
        id: 'numeros',
        nome: 'Estatísticas e recordes',
        padrao: 'todos'
    },
    {
        id: 'marcos',
        nome: 'Histórico de marcos',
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
        },
        marcos: {}
    };
}
const validMarcos = (m)=>!!m && typeof m === 'object' && !Array.isArray(m) && Object.entries(m).every(([k, t])=>!!perfilItem('conquistas', k) && Number.isSafeInteger(t) && t >= 0);
function marcosProvados(s, id) {
    const c = s.caca?.primeiras || {}, datas = Object.values(c).filter((t)=>t > 0);
    if (id === 'granito') return c.gigante || 0;
    if (id === 'cinzas') return c.rei || 0;
    if (id === 'rastro') return datas.length ? Math.min(...datas) : 0;
    if (id === 'capital') {
        const h = (s.imperialHistory || []).filter((h)=>h.winner === 0).map((h)=>h.start);
        return h.length ? Math.min(...h) : 0;
    }
    return 0;
}
function perfilMarcos(s) {
    const p = s.perfil;
    if (!p) return;
    const antigo = !p.marcos;
    if (antigo) p.marcos = {};
    for (const c of PERFIL.conquistas)if (p.marcos[c.id] === undefined && perfilLiberado(s, 'conquistas', c)) p.marcos[c.id] = antigo ? marcosProvados(s, c.id) : s.t;
    if (s.vip?.concessoes) {
        for(const id in p.marcos)if (s.vip.concessoes['conquista:' + id] === undefined) vipPontos(s, 'conquista', id);
    }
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
    ].length <= PERFIL_LIMITES.descricao && textos(p.destaques) && p.destaques.length <= PERFIL_LIMITES.destaques && p.destaques.every((id)=>!!perfilItem('conquistas', id)) && (p.marcos === undefined || validMarcos(p.marcos)) && textos(p.desbloqueios) && !!p.privado && PERFIL_FAIXAS.includes(p.privado.faixa) && Object.keys(p.privado).length === 1 && (p.social === undefined || validPerfilSocial(p.social)) && (p.visual === undefined || validVisual(p.visual));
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
        if (k === 'registrado' || k === 'marcos' && x.marcos === undefined) continue;
        t[k] = x[k];
        if (validPerfil(t)) b[k] = x[k];
    }
    b.registrado = x.registrado === true && !!b.nome;
    if (x.visual && typeof x.visual === 'object') {
        const v = Object.fromEntries(Object.entries(x.visual).filter(([k, id])=>validVisual({
                [k]: id
            })));
        if (Object.keys(v).length) b.visual = v;
    }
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
function perfilRevogar(s, grupo, id) {
    const p = s.perfil, k = perfilChave(grupo, id);
    if (!p || !p.desbloqueios.includes(k)) return;
    p.desbloqueios = p.desbloqueios.filter((x)=>x !== k);
    const x = perfilItem(grupo, id);
    if (perfilLiberado(s, grupo, x)) return;
    if (grupo === 'molduras' && p.moldura === id) p.moldura = 'ferro';
    if (grupo === 'retratos' && p.retrato === id) p.retrato = p.personagem === 'f' ? 'alda' : 'governador';
    if (grupo === 'simbolos' && p.brasao.simbolo === id) p.brasao = {
        ...BRASAO_PADRAO
    };
    for (const [campo, g] of Object.entries(VISUAL_CAMPOS))if (g === grupo && p.visual?.[campo] === id) visualTroca(p, campo, '');
}
function visualTroca(p, campo, id) {
    const v = {
        ...p.visual
    };
    if (id) v[campo] = id;
    else delete v[campo];
    if (Object.keys(v).length) p.visual = v;
    else delete p.visual;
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
            'foto',
            'visual'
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
    if ('visual' in d) {
        check(d.visual && typeof d.visual === 'object' && Object.keys(d.visual).length > 0 && Object.keys(d.visual).every((k)=>Object.hasOwn(VISUAL_CAMPOS, k)), 'INVALID');
        for (const [k, id] of Object.entries(d.visual))visualTroca(p, k, id === '' ? '' : usar(VISUAL_CAMPOS[k], id));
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
            delete p.visual;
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
    const i = Number.isInteger(b.seat) && b.seat >= 0 ? b.seat : w.bots.indexOf(b), [forma, divisao, simbolo, cor1, cor2] = BRASOES_RIVAIS[(i < 0 ? 0 : i) % BRASOES_RIVAIS.length];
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
function perfilPoder(b) {
    const cidade = sum(b.levels) * 100, saber = sum(b.tech) * 70;
    return {
        militar: Math.max(0, power(b) - cidade - saber),
        tecnologico: saber,
        cidade
    };
}
function perfilRecordes(b) {
    const l = [], m = Object.entries(b.caca?.melhor || {}).filter(([e])=>cacaEspecie(e) && !cacaEspecie(e).encontro).sort((x, y)=>y[1] - x[1])[0];
    if (m) l.push({
        texto: 'Maior criatura vencida',
        valor: cacaNome(m[0]) + ' nível ' + m[1]
    });
    const chefe = Object.entries(b.caca?.dano || {}).sort((x, y)=>y[1] - x[1])[0];
    if (chefe && chefe[1] > 0 && cacaEspecie(chefe[0])) l.push({
        texto: 'Dano somado a um chefe',
        valor: cacaNome(chefe[0]) + ' · ' + chefe[1].toLocaleString('pt-BR')
    });
    if (b.strategy?.best) l.push({
        texto: 'Maior desafio de campanha',
        valor: 'Nível ' + b.strategy.best
    });
    return l;
}
function perfilEspecializacao(b) {
    if (sum(b.tech) < 10) return null;
    const l = RESEARCH_BRANCHES.map(([nome, ids], i)=>({
            i,
            nome,
            parte: ids.reduce((n, k)=>n + b.tech[k], 0) / ids.reduce((n, k)=>n + ACADEMIA[k].maximo, 0)
        })).sort((x, y)=>y.parte - x.parte);
    return l[0].parte - l[1].parte < .04 ? {
        nome: 'Equilibrada',
        arvore: -1
    } : {
        nome: l[0].nome,
        arvore: l[0].i
    };
}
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
function perfilApresentacao(w, b, ver = {}) {
    const p = b.perfil, foto = ver.fotoV ?? 1;
    return {
        brasao: {
            ...brasaoDe(w, b)
        },
        nome: p?.nome || ver.nomeReserva || 'Governante',
        reino: b.cityName || ver.reinoReserva || 'Valedouro',
        retrato: perfilItem('retratos', p?.retrato || 'governador').arte,
        moldura: p?.moldura || 'ferro',
        titulo: perfilTitulo(b),
        visual: {
            ...p?.visual
        },
        estilo: p?.estilo || '',
        foto: foto && perfilSocial(p) && p.social?.foto && podeVer(p, 'foto', ver.relacao || (b === w ? 'eu' : 'outro')) ? foto : 0
    };
}
function perfilPublico(w, b, ver = {}) {
    const p = b.perfil, i = lugarDe(w, b), eu = b === w;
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
        reino: b.cityName || 'Reino de ' + (b.ia?.nome || rivals[i] || 'fronteira'),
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
        tinta: !!b.region.tinta,
        nome: allianceName(w, clan),
        sigla: allianceOf(w, clan)?.tag || ''
    } : null;
    const abates = b.caca?.abates || {}, chefes = (abates.gigante || 0) + (abates.rei || 0), temporadas = b.imperialHistory && eu ? b.imperialHistory : w.imperialHistory;
    return {
        ...base,
        ...perfilApresentacao(w, b, {
            ...ver,
            relacao
        }),
        descricao: p && social && ve('descricao') ? p.descricao : '',
        destaques: ve('conquistas') ? (p?.destaques || []).slice() : [],
        humano: true,
        codigo: ver.codigo || codigoGovernador(w.start, indice),
        poder: power(b),
        posicao: rankTable(w, 'poder').findIndex((r)=>r.i === indice) + 1,
        curtidas,
        influencia: influenciaDe(curtidas, b.story?.capitulos.length || 0, conquistas.length, titulos),
        vip: b.vip ? vipView(b).nivel : 0,
        alianca,
        especializacao: p ? perfilEspecializacao(b) : null,
        provincia: ve('provincia') ? PROVINCIAS[provinciaDe(b.base)].nome : null,
        ingresso: ve('ingresso') ? ver.ingresso || w.start : null,
        presenca: ve('atividade') ? ver.atividade || null : null,
        conquistas: ve('conquistas') ? conquistas : null,
        numeros: ve('numeros') ? {
            ...perfilPoder(b),
            pesquisas: sum(b.tech),
            coletado: b.stats?.coleta || 0,
            treinados: b.stats?.treino || 0,
            curados: b.stats?.cura || 0,
            obras: b.stats?.obras || 0,
            batalhas: b.stats?.vitorias || 0,
            defesas: b.stats?.defesas || 0,
            recordes: perfilRecordes(b)
        } : null,
        marcos: ve('marcos') && p ? Object.entries(p.marcos || {}).map(([id, t])=>({
                id,
                t
            })).sort((x, y)=>y.t - x.t).slice(0, 12) : null,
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
const CARTEIRA_VERSAO = 1;
const CARTEIRA_AMBIENTES = [
    'local',
    'ensaio',
    'producao'
];
const CARTEIRA_TIPOS = [
    'ganho',
    'compra',
    'gasto',
    'estorno',
    'ajuste'
];
const cicloLoja = 30 * day;
const periodMes = (t)=>Math.floor(t / cicloLoja);
const lojaFimMes = (t)=>(periodMes(t) + 1) * cicloLoja;
const lojaFimSemana = (t)=>((periodWeek(t) + 1) * 7 - 3) * day;
const lojaPeriodo = (t, tipo)=>tipo === 'semana' ? periodWeek(t) : tipo === 'mes' ? periodMes(t) : tipo === 'dia' ? periodDay(t) : 0;
function carteiraNova(s, ambiente = 'local') {
    return {
        versao: CARTEIRA_VERSAO,
        ambiente,
        saldo: 0,
        fechado: 0,
        divida: 0,
        seq: 0,
        livro: [],
        chaves: {},
        limites: {},
        eventos: Object.fromEntries(LOJA.eventos.map((e)=>[
                e.id,
                {
                    base: PERFIL_REQ[e.tipo].valor(s),
                    pagos: 0
                }
            ])),
        hist: [],
        pedidos: {}
    };
}
function carteiraIniciar(s, ambiente = 'local') {
    if (!s.carteira) s.carteira = carteiraNova(s, ambiente);
}
function carteiraAmbiente(s, novo) {
    const c = s.carteira;
    check(c && CARTEIRA_AMBIENTES.includes(novo), 'INVALID');
    if (c.ambiente === novo) return;
    check(c.ambiente !== 'producao', 'WALLET_ENV');
    check(novo !== 'producao' || c.seq === 0, 'WALLET_ENV');
    c.ambiente = novo;
}
const carteiraId = (s, n)=>'MR-' + (s.start || 0).toString(36).toUpperCase() + '-' + String(n).padStart(5, '0');
function carteiraLanca(s, { q, tipo, origem, destino, ref = '' }) {
    const c = s.carteira;
    check(c && Number.isSafeInteger(q) && q !== 0 && CARTEIRA_TIPOS.includes(tipo), 'INVALID');
    check(c.saldo + q >= 0, 'NO_COINS');
    check(Number.isSafeInteger(c.saldo + q), 'INVALID');
    c.saldo += q;
    c.seq++;
    registrarValor(s, 'carteira', tipo + (q > 0 ? '-entrada' : '-saida'), q);
    const l = {
        n: c.seq,
        id: carteiraId(s, c.seq),
        t: s.t,
        tipo,
        origem: String(origem).slice(0, 60),
        destino: String(destino).slice(0, 60),
        ref: String(ref).slice(0, 80),
        q,
        saldo: c.saldo
    };
    c.livro.push(l);
    while(c.livro.length > LOJA.moeda.livro)c.fechado += c.livro.shift().q;
    if (q > 0 && c.divida > 0) {
        const paga = Math.min(c.divida, q);
        c.divida -= paga;
        registrarValor(s, 'divida', 'quitacao', -paga);
        carteiraLanca(s, {
            q: -paga,
            tipo: 'ajuste',
            origem: 'carteira',
            destino: 'dívida de estorno',
            ref
        });
    }
    return l;
}
function validCarteira(c) {
    const nat = (n)=>Number.isSafeInteger(n) && n >= 0, obj = (o)=>!!o && typeof o === 'object' && !Array.isArray(o);
    if (!obj(c) || c.versao !== CARTEIRA_VERSAO || !CARTEIRA_AMBIENTES.includes(c.ambiente) || ![
        c.saldo,
        c.divida,
        c.seq
    ].every(nat) || !Number.isSafeInteger(c.fechado) || !Array.isArray(c.livro) || c.livro.length > LOJA.moeda.livro) return false;
    let soma = c.fechado, n = c.seq - c.livro.length;
    if (n < 0 || soma < 0) return false;
    for (const l of c.livro){
        if (!obj(l) || l.n !== ++n || !Number.isSafeInteger(l.q) || l.q === 0 || !nat(l.t) || !CARTEIRA_TIPOS.includes(l.tipo) || [
            l.id,
            l.origem,
            l.destino,
            l.ref
        ].some((v)=>typeof v !== 'string')) return false;
        soma += l.q;
        if (l.saldo !== soma || soma < 0) return false;
    }
    return soma === c.saldo && obj(c.chaves) && Object.values(c.chaves).every(nat) && obj(c.limites) && Object.values(c.limites).every((v)=>Array.isArray(v) && v.length === 2 && v.every(nat)) && obj(c.eventos) && Object.values(c.eventos).every((e)=>obj(e) && nat(e.base) && nat(e.pagos)) && Array.isArray(c.hist) && c.hist.length <= LOJA.moeda.historico && c.hist.every((h)=>obj(h) && nat(h.t) && typeof h.produto === 'string' && nat(h.n) && nat(h.q)) && obj(c.pedidos) && Object.keys(c.pedidos).length <= LOJA.moeda.historico && Object.values(c.pedidos).every((p)=>obj(p) && nat(p.t) && nat(p.moedas) && [
            'entregue',
            'estornado'
        ].includes(p.estado));
}
function carteiraRepara(s, x) {
    const b = carteiraNova(s, CARTEIRA_AMBIENTES.includes(x?.ambiente) ? x.ambiente : 'local');
    if (!x || typeof x !== 'object') return b;
    for (const k of [
        'chaves',
        'limites',
        'eventos',
        'hist',
        'pedidos',
        'divida'
    ]){
        const antes = b[k];
        b[k] = x[k];
        if (!validCarteira(b)) b[k] = antes;
    }
    const t = structuredClone(b);
    t.livro = x.livro;
    t.fechado = x.fechado;
    t.seq = x.seq;
    if (Array.isArray(t.livro)) {
        t.saldo = (Number.isSafeInteger(t.fechado) ? t.fechado : 0) + t.livro.reduce((n, l)=>n + (l?.q || 0), 0);
        if (validCarteira(t)) return t;
    }
    return b;
}
const LOJA_PRODUTOS = [
    ...LOJA.avulsos.map(([cat, item, semana, cota, gasta])=>({
            id: 'item:' + item,
            cat,
            item,
            itens: {
                [item]: 1
            },
            preco: LOJA_VALOR[item],
            semana,
            cota,
            gasta: gasta || 0,
            lote: Math.min(10, semana)
        })),
    ...LOJA.ofertas.map((o)=>({
            ...o,
            cat: 'ofertas',
            oferta: true,
            lote: 1
        })),
    ...LOJA_COSMETICOS.filter((c)=>c.preco > 0).map((c)=>({
            ...c,
            id: c.grupo + ':' + c.id,
            cat: LOJA_GRUPOS[c.grupo][0],
            cosmeticos: [
                [
                    c.grupo,
                    c.id
                ]
            ],
            unico: true,
            lote: 1
        }))
];
const LOJA_POR_ID = Object.fromEntries(LOJA_PRODUTOS.map((p)=>[
        p.id,
        p
    ]));
const lojaPacote = (id)=>LOJA.pacotes.find((p)=>p.id === id);
const lojaCosmetico = (grupo, id)=>LOJA_COSMETICOS.find((c)=>c.grupo === grupo && c.id === id);
const lojaTem = (s, [grupo, id])=>(s.perfil?.desbloqueios || []).includes(perfilChave(grupo, id));
const lojaSoma = (itens)=>Object.entries(itens || {}).reduce((n, [id, q])=>n + LOJA_VALOR[id] * q, 0);
const lojaHoras = (itens)=>Object.entries(itens || {}).reduce((n, [id, q])=>n + (LOJA_HORAS[id] || 0) * q, 0);
function lojaPreco(s, p) {
    if (!p.oferta) return {
        preco: p.preco,
        cheio: p.preco
    };
    const cheio = lojaSoma(p.itens) + (p.cosmeticos || []).filter((c)=>!lojaTem(s, c)).reduce((n, [g, id])=>n + lojaCosmetico(g, id).preco, 0);
    return {
        preco: Math.round(cheio * (100 - p.desconto) / 100),
        cheio
    };
}
const lojaUso = (s, chave, tipo)=>{
    const v = s.carteira?.limites[chave + ':' + tipo], p = lojaPeriodo(s.t, tipo);
    return v && v[0] >= p ? v[1] : 0;
};
function lojaGastaLimite(s, chave, tipo, n) {
    const p = lojaPeriodo(s.t, tipo), v = s.carteira.limites[chave + ':' + tipo];
    s.carteira.limites[chave + ':' + tipo] = v && v[0] >= p ? [
        v[0],
        v[1] + n
    ] : [
        p,
        n
    ];
}
function lojaCotas(p) {
    const r = {};
    if (p.cota) r[p.cota] = p.gasta;
    if (p.oferta) {
        const h = lojaHoras(p.itens);
        if (h) r.aceleracao = h;
        for (const [id, n] of Object.entries(p.itens || {})){
            const item = LOJA_POR_ID['item:' + id];
            if (item?.cota && item.cota !== 'aceleracao') r[item.cota] = (r[item.cota] || 0) + n * item.gasta;
        }
    }
    return r;
}
function lojaCabe(s, p) {
    const nao = (code, motivo)=>({
            max: 0,
            code,
            motivo
        });
    if (!s.carteira || !s.perfil) return nao('REQUIREMENT', 'A carteira ainda não foi aberta.');
    if (p.exige && s.levels[0] < p.exige) return nao('REQUIREMENT', 'Disponível a partir do castelo ' + p.exige + '.');
    if (p.cosmeticos && !p.itens && p.cosmeticos.every((c)=>lojaTem(s, c))) return nao('OWNED', 'Você já tem.');
    let max = p.lote || 1, motivo = '', renova = 0;
    function limitar(restam, tipo, mensagem) {
        max = Math.min(max, restam);
        if (restam >= 1) return;
        const fim = tipo === 'semana' ? lojaFimSemana(s.t) : lojaFimMes(s.t);
        if (fim > renova) {
            renova = fim;
            motivo = mensagem;
        }
    }
    for (const tipo of [
        'semana',
        'mes'
    ]){
        const periodo = tipo === 'semana' ? 'da semana' : 'do mês';
        if (p[tipo]) limitar(p[tipo] - lojaUso(s, 'p:' + p.id, tipo), tipo, 'Limite ' + periodo + ' alcançado.');
    }
    for (const [id, gasta] of Object.entries(lojaCotas(p))){
        const c = LOJA.cotas[id];
        for (const tipo of [
            'semana',
            'mes'
        ])if (c[tipo]) {
            const restam = Math.floor((c[tipo] - lojaUso(s, 'c:' + id, tipo)) / gasta);
            limitar(restam, tipo, 'Limite de ' + c.nome + ' ' + (tipo === 'semana' ? 'da semana' : 'do mês') + ': ' + c[tipo] + ' ' + c.unidade + '.');
        }
    }
    if (max < 1) return {
        ...nao('SHOP_LIMIT', motivo),
        renova
    };
    for (const [id, q] of Object.entries(p.itens || {}))max = Math.min(max, Math.floor((itemLimit - itemCount(s, id)) / q));
    if (max < 1) return nao('ITEM_LIMIT', 'A mochila está cheia para este item.');
    return {
        max,
        code: '',
        motivo: ''
    };
}
function lojaHistoria(s, h) {
    s.carteira.hist = [
        {
            t: s.t,
            ...h
        },
        ...s.carteira.hist
    ].slice(0, LOJA.moeda.historico);
}
function lojaCompra(s, { produto, n = 1, preco }, ref = '') {
    const p = typeof produto === 'string' && Object.hasOwn(LOJA_POR_ID, produto) ? LOJA_POR_ID[produto] : null;
    check(p && Number.isSafeInteger(n) && n > 0, 'INVALID');
    const cabe = lojaCabe(s, p);
    check(n <= cabe.max, cabe.code || 'SHOP_LIMIT');
    const total = lojaPreco(s, p).preco * n;
    check(preco === total, 'PRICE');
    check(total > 0 && s.carteira.saldo >= total, 'NO_COINS');
    carteiraLanca(s, {
        q: -total,
        tipo: 'gasto',
        origem: 'carteira',
        destino: 'loja:' + p.id + (n > 1 ? ' x' + n : ''),
        ref
    });
    for (const tipo of [
        'semana',
        'mes'
    ])if (p[tipo]) lojaGastaLimite(s, 'p:' + p.id, tipo, n);
    for (const [id, gasta] of Object.entries(lojaCotas(p)))for (const tipo of [
        'semana',
        'mes'
    ])if (LOJA.cotas[id][tipo]) lojaGastaLimite(s, 'c:' + id, tipo, gasta * n);
    for (const [id, q] of Object.entries(p.itens || {}))modifyItem(s, id, q * n);
    for (const c of p.cosmeticos || [])if (!lojaTem(s, c)) perfilConceder(s, c[0], c[1]);
    lojaHistoria(s, {
        produto: p.id,
        n,
        q: total,
        ref: carteiraId(s, s.carteira.seq)
    });
}
function lojaGanhos(s) {
    const c = s.carteira;
    if (!c) return [];
    const feitos = LOJA.feitos.map((f)=>{
        const v = PERFIL_REQ[f.tipo].valor(s), pago = c.chaves['feito:' + f.id] !== undefined;
        return {
            ...f,
            valor: Math.min(v, f.n),
            pago,
            pronto: !pago && v >= f.n,
            texto: PERFIL_REQ[f.tipo].texto(f.n)
        };
    });
    const eventos = LOJA.eventos.map((e)=>{
        const r = c.eventos[e.id] || {
            base: 0,
            pagos: 0
        }, feitas = Math.max(0, PERFIL_REQ[e.tipo].valor(s) - r.base - r.pagos), noMes = Math.max(0, e.porMes - lojaUso(s, 'e:' + e.id, 'mes'));
        const teto = c.ambiente === 'local' ? Math.max(0, Math.floor((LOJA.tetoEventosLocal - (c.chaves.eventosLocal || 0)) / e.moedas)) : Infinity;
        return {
            ...e,
            evento: true,
            feitas,
            noMes,
            pronto: Math.min(feitas, noMes, teto) > 0,
            esgotado: teto < 1
        };
    });
    const semana = periodWeek(s.t);
    return [
        ...feitos,
        ...eventos,
        {
            ...LOJA.cesta,
            cesta: true,
            pronto: (c.chaves.cesta ?? -1) < semana,
            volta: lojaFimSemana(s.t)
        }
    ];
}
const lojaAvisos = (s)=>lojaGanhos(s).filter((g)=>g.pronto).length;
function lojaResgata(s, id) {
    const g = lojaGanhos(s).find((g)=>g.id === id);
    check(g, 'INVALID');
    check(g.pronto, 'CLAIMED');
    const c = s.carteira;
    if (g.cesta) {
        c.chaves.cesta = periodWeek(s.t);
        for (const [i, q] of Object.entries(g.itens))modifyItem(s, i, q);
        lojaHistoria(s, {
            produto: 'cesta',
            n: 1,
            q: 0,
            ref: ''
        });
        return;
    }
    if (g.evento) {
        c.eventos[id].pagos++;
        lojaGastaLimite(s, 'e:' + id, 'mes', 1);
        if (c.ambiente === 'local') c.chaves.eventosLocal = (c.chaves.eventosLocal || 0) + g.moedas;
        carteiraLanca(s, {
            q: g.moedas,
            tipo: 'ganho',
            origem: 'evento:' + id,
            destino: 'carteira',
            ref: id + '#' + c.eventos[id].pagos
        });
        return;
    }
    c.chaves['feito:' + id] = s.t;
    carteiraLanca(s, {
        q: g.moedas,
        tipo: 'ganho',
        origem: 'feito:' + id,
        destino: 'carteira',
        ref: g.nome
    });
}
function lojaOrder(s, payload) {
    const op = payload?.op;
    carteiraIniciar(s);
    if (op === 'comprar') return lojaCompra(s, payload);
    if (op === 'resgatar') return lojaResgata(s, payload.id);
    throw Error('INVALID');
}
function lojaConteudo(s, p) {
    const itens = {
        ...p.itens
    }, novos = [], repetidos = [];
    for (const c of [
        p.cosmetico,
        p.extra
    ])if (c) (lojaTem(s, c) ? repetidos : novos).push(c);
    if (repetidos.length) for (const [id, q] of Object.entries(LOJA.cosmeticoRepetido))itens[id] = (itens[id] || 0) + q * repetidos.length;
    return {
        moedas: p.moedas,
        itens,
        cosmeticos: novos,
        repetidos
    };
}
function lojaPacoteCabe(s, p) {
    if (!s.carteira || !s.perfil) return {
        ok: false,
        code: 'REQUIREMENT',
        motivo: 'A carteira ainda não foi aberta.'
    };
    if ([
        'menor13',
        '13a17'
    ].includes(s.perfil.privado.faixa)) return {
        ok: false,
        code: 'AGE',
        motivo: 'Compras em dinheiro só são oferecidas a maiores de 18 anos.'
    };
    if (s.levels[0] < p.exige) return {
        ok: false,
        code: 'REQUIREMENT',
        motivo: 'Disponível a partir do castelo ' + p.exige + '.'
    };
    const resta = p.mes - lojaUso(s, 'k:' + p.id, 'mes');
    return resta > 0 ? {
        ok: true,
        code: '',
        motivo: '',
        resta
    } : {
        ok: false,
        code: 'SHOP_LIMIT',
        motivo: 'Limite do mês alcançado: ' + p.mes + (p.mes > 1 ? ' compras.' : ' compra.'),
        resta: 0
    };
}
function lojaEntregaPacote(s, d) {
    return comOrigem(d.ambiente === 'ensaio' ? 'ensaio' : 'comercial', ()=>entregarPacote(s, d));
}
function entregarPacote(s, { pedido, pacote, ambiente }) {
    const p = lojaPacote(pacote), c = s.carteira;
    check(p && c && typeof pedido === 'string' && pedido.length > 5 && pedido.length <= 60, 'INVALID');
    check(pedido !== '__proto__', 'INVALID');
    if (Object.hasOwn(c.pedidos, pedido) || Object.hasOwn(c.chaves, 'pedido:' + pedido)) return false;
    check(ambiente !== 'local' && c.ambiente === ambiente, 'WALLET_ENV');
    const e = lojaConteudo(s, p);
    carteiraLanca(s, {
        q: p.moedas,
        tipo: 'compra',
        origem: (ambiente === 'producao' ? 'provedor' : 'ensaio') + ':' + p.id,
        destino: 'carteira',
        ref: pedido
    });
    const sobra = {};
    for (const [id, q] of Object.entries(e.itens)){
        const cabe = Math.min(q, itemLimit - itemCount(s, id));
        if (cabe) modifyItem(s, id, cabe, 'pacote');
        if (q > cabe) sobra[id] = q - cabe;
    }
    const anexo = Object.keys(sobra).length ? 'pacote-' + c.seq : null;
    if (anexo) postAdd(s, {
        id: anexo,
        cat: 'presentes',
        titulo: p.nome,
        importante: true,
        texto: 'Faltou espaço na mochila. Libere espaço para receber o restante do pacote.',
        itens: sobra
    });
    for (const [g, id] of e.cosmeticos)perfilConceder(s, g, id);
    lojaGastaLimite(s, 'k:' + p.id, 'mes', 1);
    c.pedidos[pedido] = {
        t: s.t,
        pacote: p.id,
        centavos: p.centavos,
        moedas: p.moedas,
        itens: e.itens,
        cosmeticos: e.cosmeticos,
        estado: 'entregue',
        ...anexo ? {
            anexo
        } : {}
    };
    const ids = Object.keys(c.pedidos);
    if (ids.length > LOJA.moeda.historico) {
        c.chaves['pedido:' + ids[0]] = 1;
        delete c.pedidos[ids[0]];
    }
    lojaHistoria(s, {
        produto: 'pacote:' + p.id,
        n: 1,
        q: p.moedas,
        ref: pedido
    });
    s.v++;
    return true;
}
function lojaEstornaPacote(s, pedido) {
    return comOrigem(s.carteira?.ambiente === 'ensaio' ? 'ensaio' : 'comercial', ()=>estornarPacote(s, pedido));
}
function estornarPacote(s, pedido) {
    const c = s.carteira, p = c?.pedidos[pedido];
    check(p, 'INVALID');
    if (p.estado === 'estornado') return null;
    const tira = Math.min(c.saldo, p.moedas), faltou = {};
    check(Number.isSafeInteger(c.divida + (p.moedas - tira)), 'INVALID');
    if (tira) carteiraLanca(s, {
        q: -tira,
        tipo: 'estorno',
        origem: 'carteira',
        destino: 'reembolso:' + p.pacote,
        ref: pedido
    });
    c.divida += p.moedas - tira;
    registrarValor(s, 'divida', 'estorno', p.moedas - tira);
    const carta = p.anexo && s.post?.find((m)=>m.id === p.anexo && postPendente(m));
    if (carta) {
        for (const [id, q] of Object.entries(carta.itens)){
            if (itemWatcher) itemWatcher(s, 'correio', 'estorno', id, -q);
        }
        s.post = s.post.filter((m)=>m !== carta);
    }
    for (const [id, q] of Object.entries(p.itens)){
        const entregue = q - (carta?.itens[id] || 0), n = Math.min(entregue, itemCount(s, id));
        if (n) modifyItem(s, id, -n, 'estorno');
        if (n < entregue) faltou[id] = entregue - n;
    }
    for (const [g, id] of p.cosmeticos)perfilRevogar(s, g, id);
    p.estado = 'estornado';
    lojaHistoria(s, {
        produto: 'estorno:' + p.pacote,
        n: 1,
        q: p.moedas,
        ref: pedido
    });
    s.v++;
    return {
        moedas: tira,
        divida: p.moedas - tira,
        faltou
    };
}
const lojaReais = (centavos)=>'R$ ' + (centavos / 100).toFixed(2).replace('.', ',');
const lojaMoedas = (n)=>n.toLocaleString('pt-BR') + ' ' + (n === 1 ? LOJA.moeda.nome : LOJA.moeda.plural);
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
function cartaoPerfil(w, s, codigo) {
    const p = perfilPublico(w, s, {
        codigo,
        relacao: 'outro'
    });
    return {
        tipo: 'perfil',
        c: codigo,
        nome: p.nome,
        titulo: p.titulo,
        castelo: p.castelo,
        poder: p.poder,
        retrato: p.retrato,
        moldura: p.moldura,
        ...Object.keys(p.visual || {}).length ? {
            visual: p.visual
        } : {}
    };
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
function fotoLimpar(b, livre) {
    const r = livre || RULES.social.foto, lado = (n)=>livre ? n >= 16 && n <= r.lado : n === r.lado, falhar = ()=>check(false, 'FOTO');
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
                if (quadro || b[i + 4] !== 8 || !lado(b[i + 5] << 8 | b[i + 6]) || !lado(b[i + 7] << 8 | b[i + 8]) || canais !== 1 && canais !== 3 || n !== 8 + 3 * canais) falhar();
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
    if (livre) falhar();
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
        if (b.human || b.fora) return;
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
const RELATO = {
    categorias: [
        {
            id: 'bug',
            nome: 'Bugs e erros',
            arte: 'medal_build'
        },
        {
            id: 'conexao',
            nome: 'Multiplayer e conexão',
            arte: 'medal_map'
        },
        {
            id: 'desempenho',
            nome: 'Desempenho e travamentos',
            arte: 'medal_queue'
        },
        {
            id: 'visual',
            nome: 'Problemas visuais',
            arte: 'medal_city'
        },
        {
            id: 'tutorial',
            nome: 'Tutorial e dificuldade',
            arte: 'medal_book'
        },
        {
            id: 'economia',
            nome: 'Economia e balanceamento',
            arte: 'medal_collect'
        },
        {
            id: 'sugestao',
            nome: 'Sugestões',
            arte: 'medal_crown'
        },
        {
            id: 'outro',
            nome: 'Outros',
            arte: 'medal_event'
        }
    ],
    estados: {
        novo: 'Novo',
        analise: 'Em análise',
        confirmado: 'Confirmado',
        corrigido: 'Corrigido',
        duplicado: 'Duplicado',
        arquivado: 'Arquivado'
    },
    prioridades: [
        'Sem prioridade',
        'Baixa',
        'Média',
        'Alta'
    ],
    texto: {
        min: 5,
        max: 2000
    },
    resposta: 1000,
    nota: 2000,
    imagem: {
        bytes: 122880,
        lado: 1280
    },
    esperaMs: 15000,
    porHora: 5,
    porDia: 15
};
const AVISO_TIPOS = {
    manutencao: 'Manutenção',
    problema: 'Problema conhecido',
    correcao: 'Correção',
    novidade: 'Novidade',
    evento: 'Evento',
    atualizacao: 'Atualização obrigatória'
};
const AJUSTES = [
    {
        id: 'feedback',
        nome: 'Botão de feedback',
        nota: 'Medalha na cidade e no mapa'
    },
    {
        id: 'convite',
        nome: 'Convite após o tutorial',
        nota: 'Sir Aldric convida uma única vez'
    },
    {
        id: 'pesquisa',
        nome: 'Pesquisa de satisfação',
        nota: 'Uma nota por conta a cada versão'
    },
    {
        id: 'presenca',
        nome: 'Contador de jogadores online',
        nota: 'Quantas pessoas estão no reino'
    },
    {
        id: 'avisos',
        nome: 'Avisos administrativos',
        nota: 'Manutenções, correções e novidades'
    }
];
const ajusteLigado = (bits, id)=>!!(bits >> AJUSTES.findIndex((a)=>a.id === id) & 1);
const FALHA_TIPOS = {
    tela: 'Erro de interface',
    sincronia: 'Falha de sincronização',
    comando: 'Ordem com defeito técnico',
    conexao: 'Desconexão e reconexão',
    travamento: 'Travamento',
    lentidao: 'Carregamento demorado',
    servidor: 'Erro no servidor'
};
const RELATO_SISTEMA = /^(Android|iOS|Windows|macOS|Linux|Outro)( \d{1,3})?$/;
const FALHA_COMANDO = [
    'SAVE',
    'REUSED_ID'
];
function falhaLimpar(v, max = 240) {
    return String(v ?? '').normalize('NFKC').replace(/eyJ[\w-]+(\.[\w-]*)*|sb_\w+|Bearer\s+\S+/gi, '[credencial]').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email]').replace(/\b(?:https?|wss?|data|blob|file|postgres(?:ql)?|coroasdeferro):\S+/gi, '[endereço]').replace(/\b[0-9a-f]{8}-[0-9a-f-]{20,}\b|\b[\w-]{32,}\b/gi, '[id]').replace(/"[^"]*"|“[^”]*”|'[^']{25,}'/g, '[texto]').replace(/\d+/g, '#').replace(/[\u0000-\u001f\u007f-\u009f<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}
function falhaMarca(tipo, resumo) {
    let a = 2166136261, b = 5381;
    for (const c of tipo + '|' + resumo){
        const n = c.codePointAt(0);
        a = Math.imul(a ^ n, 16777619);
        b = Math.imul(b, 33) ^ n;
    }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
const RELATO_COMUNS = new Set('para como mais quando onde esse essa este esta isso aqui muito está estão pode poderia fazer tem tenho não nao sim uma uns umas dos das com sem por que quem qual meu minha seus suas jogo depois antes sempre ainda também tambem fica ficou'.split(' '));
function relatoPalavras(t) {
    return [
        ...new Set(String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((p)=>p.length > 3 && !RELATO_COMUNS.has(p)).map((p)=>p.slice(0, 6)))
    ].slice(0, 60);
}
function relatoSemelhanca(a, b) {
    if (!a.length || !b.length) return 0;
    const m = new Set(b);
    let n = 0;
    for (const p of a)if (m.has(p)) n++;
    return n / Math.min(a.length, b.length) * Math.min(1, n / 3);
}
function relatoAgrupar(l, corte = .6) {
    const grupos = [], de = new Map();
    for (const r of l.slice().sort((a, b)=>a.id - b.id)){
        const p = relatoPalavras(r.texto), dono = r.principal ? de.get(r.principal) : null;
        const g = dono || grupos.find((g)=>g.categoria === r.categoria && relatoSemelhanca(p, g.palavras) >= corte);
        if (g) {
            g.ids.push(r.id);
            de.set(r.id, g);
        } else {
            const n = {
                chave: r.id,
                categoria: r.categoria,
                palavras: p,
                ids: [
                    r.id
                ]
            };
            grupos.push(n);
            de.set(r.id, n);
        }
    }
    return grupos.filter((g)=>g.ids.length > 1).sort((a, b)=>b.ids.length - a.ids.length || b.chave - a.chave).map(({ chave, categoria, ids })=>({
            chave,
            categoria,
            ids
        }));
}
function tabelaCsv(colunas, linhas) {
    const celula = (v)=>{
        let t = v === null || v === undefined ? '' : String(v);
        if (typeof v === 'string' && /^[\s]*[=+\-@]|^[\t\r]/.test(t)) t = "'" + t;
        return /[",;\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
    };
    return '\ufeff' + [
        colunas,
        ...linhas.map((l)=>colunas.map((c)=>l[c]))
    ].map((l)=>l.map(celula).join(',')).join('\r\n') + '\r\n';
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
const STORY_VERSAO = 3;
const STORY_GUIA_ATE = 4;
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
            texto: 'Quando o último senhor partiu, a névoa subiu dos lagos e engoliu metade da cidade.'
        },
        {
            rosto: 'determinada',
            plano: 'castelo',
            texto: 'Resta este recinto, e resta {o senhor|a senhora}. {reino} espera por {nome}.'
        }
    ],
    cerimonia: {
        rosto: 'comemorativa',
        texto: 'Quando chegamos aqui havia cinza e silêncio. Hoje há pão, muro e guarda. {Meu senhor|Minha senhora}, o vale já sabe de quem é esta casa.'
    },
    retorno: {
        rosto: 'satisfeita',
        texto: 'Que bom ver {o senhor|a senhora} de volta. Enquanto esteve fora:',
        ataque: [
            'Ainda bem que voltou, {meu senhor|minha senhora}. Tivemos visita armada. Isto é o que apurei:',
            'Segurei o que pude na sua ausência. Houve combate às nossas portas:'
        ],
        curta: [
            'Que bom ver {o senhor|a senhora} de volta. Enquanto esteve fora:',
            'Mantive as contas em dia. Eis o que aconteceu:',
            'O reino não dormiu. Veja o que avançou:'
        ],
        longa: [
            'Faz dias que a sua cadeira está vazia, {meu senhor|minha senhora}. Guardei tudo anotado:',
            'Acendemos o fogo do salão todas as noites, à sua espera. Eis o que houve:'
        ]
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
            texto: 'Há pegadas de batedores orcs na beira da névoa. Quero um muro antes da próxima lua.'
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
    expansoes: {
        2: {
            rosto: 'comemorativa',
            titulo: 'Os Terraços do Carvalho',
            texto: 'Veja, {meu senhor|minha senhora}: a névoa solta os terraços! O velho carvalho ainda está de pé, e há terra boa à volta dele.',
            depois: 'Os Terraços do Carvalho são nossos outra vez. Mais fazendas, mais leitos e a Embaixada já têm onde ficar.'
        },
        3: {
            rosto: 'solene',
            titulo: 'A Baixada dos Lagos',
            texto: 'Onze invernos esperei por esta manhã. Dos lagos ao portão, {meu senhor|minha senhora}, a cidade inteira volta a ver o sol.',
            depois: 'Da escadaria ao portão não resta um palmo de névoa. Agora o limite desta cidade é o que o senhor dela decidir erguer.'
        }
    },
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
        estudo: {
            rosto: 'satisfeita',
            texto: 'Os estudiosos já trabalham. O saber vem com o tempo, ou com uma aceleração.',
            objetivo: 'Estudo em andamento'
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
        colher: {
            rosto: 'determinada',
            texto: 'Falta {recurso}, e o reino tem de sobra. Mande uma coluna colher enquanto a cidade produz.',
            objetivo: 'Colha {recurso} no mapa'
        },
        produzir: {
            rosto: 'neutra',
            texto: 'Falta {recurso} toda semana. Vamos à raiz: melhore {obra} e a conta passa a fechar.',
            objetivo: 'Melhore {obra}'
        },
        antes: {
            rosto: 'neutra',
            texto: 'Para chegar lá, primeiro precisamos disto: {obra}.',
            objetivo: '{obra}'
        },
        livre: {
            rosto: 'neutra',
            texto: 'Seguimos quando quiser. Eu guardo o lugar onde paramos.',
            objetivo: 'Continue quando quiser'
        }
    },
    dicas: [
        {
            id: 'dica_livre',
            rosto: 'comemorativa',
            texto: 'O básico está ensinado, {meu senhor|minha senhora}. Daqui em diante o caminho é seu; se quiser um conselho, é só tocar em mim.',
            alvo: 'cronica',
            acao: 'Ver objetivos',
            ajuda: 'missoes'
        },
        {
            id: 'dica_expansao',
            rosto: 'solene',
            texto: 'A névoa dos terraços está mais rala. No castelo ' + RULES.territorio.regioes[1].castelo + ' ela recua, e teremos lugar para mais fazendas, tendas e leitos.',
            alvo: 'lote:0',
            acao: 'Ver castelo',
            ajuda: 'territorio'
        },
        {
            id: 'dica_recinto',
            rosto: 'neutra',
            texto: 'O recinto está cheio, e isso é bom sinal. Até a névoa recuar, crescemos para cima: melhore o que já está de pé.',
            alvo: 'lote:0',
            acao: 'Ver castelo',
            ajuda: 'territorio'
        },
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
            alvo: 'hospital',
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
            id: 'dica_patio',
            rosto: 'solene',
            texto: 'A tropa que fica na cidade entra em forma no pátio das armas. Toque nela para ver quem está pronto, quem marcha e quem se cura.',
            alvo: 'patio',
            acao: 'Ver pátio',
            ajuda: 'tropas'
        },
        {
            id: 'dica_coleta',
            rosto: 'neutra',
            texto: 'O que falta no armazém costuma sobrar no mapa. Mande uma coluna a um ponto de coleta; ela colhe e volta sozinha.',
            alvo: 'mapa',
            acao: 'Abrir mapa',
            ajuda: 'recursos'
        },
        {
            id: 'dica_vip_filas',
            rosto: 'satisfeita',
            texto: 'Com o VIP ativo, treino e cura que faltem pouco também terminam sem custo, como as obras. Quanto maior o nível, maior esse tempo.',
            alvo: 'vip',
            acao: 'Ver VIP',
            ajuda: 'aceleracao'
        },
        {
            id: 'dica_protecao',
            rosto: 'determinada',
            texto: 'Reino novo não pode ser saqueado antes do castelo ' + RULES.protecao.casteloMinimo + '. Use esse tempo para erguer muro, hospital e tropa.',
            alvo: 'protecao',
            acao: 'Ver proteção',
            ajuda: 'protecao'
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
            id: 'dica_arvore',
            rosto: 'satisfeita',
            texto: 'Os estudos se ramificam em seis árvores. Quem escolhe um caminho chega mais longe do que quem prova de tudo.',
            alvo: 'academia',
            acao: 'Ver as árvores',
            ajuda: 'pesquisa'
        },
        {
            id: 'dica_marcha',
            rosto: 'neutra',
            texto: 'Nossa tropa está na estrada. No mapa, toque nela: dá para apressar, reforçar ou mandar voltar de onde estiver.',
            alvo: 'marchas',
            acao: 'Ver marchas',
            ajuda: 'marchas'
        },
        {
            id: 'dica_busca',
            rosto: 'determinada',
            texto: 'O reino é largo para procurar a pé. Diga o que quer e o nível, e meus batedores apontam o lugar.',
            alvo: 'busca',
            acao: 'Abrir busca',
            ajuda: 'busca'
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
            arte: 7,
            titulo: 'VII. Leitos e celeiros',
            castelo: 2,
            abertura: {
                rosto: 'neutra',
                texto: 'Vencemos uma escaramuça, não o inverno. Primeiro cuidemos de quem caiu e do que colhemos.'
            },
            conclusao: {
                rosto: 'satisfeita',
                texto: 'Contei doze chaminés acesas esta noite. As famílias estão voltando.'
            },
            objetivos: [
                {
                    texto: 'Hospital construído',
                    alvo: 1,
                    lote: 3,
                    valor: storyObra(3, 1),
                    rosto: 'preocupada',
                    fala: 'Quem cai em combate vai para o leito e volta a lutar. Sem leito, não volta. Erga o hospital.'
                },
                {
                    texto: 'Armazém construído',
                    alvo: 1,
                    lote: 4,
                    valor: storyObra(4, 1),
                    rosto: 'neutra',
                    fala: 'Celeiro aberto alimenta saqueador. O armazém guarda mais e esconde uma parte.'
                },
                {
                    ...storyCastelo(3),
                    rosto: 'determinada',
                    fala: 'Para ampliar o castelo, uma obra puxa a outra. Eu aponto qual vem primeiro.'
                }
            ],
            premio: storyPremio(0)
        },
        {
            id: 'cap2',
            arte: 8,
            titulo: 'VIII. Pedra sobre pedra',
            castelo: 3,
            abertura: {
                rosto: 'preocupada',
                texto: 'Os tambores soam mais perto à noite. Muro alto não assusta orc, mas deixa criança dormir.'
            },
            conclusao: {
                rosto: 'satisfeita',
                texto: 'Encostei a mão no muro novo. Ele não treme. Nós também não.'
            },
            objetivos: [
                {
                    texto: 'Campo de arqueiros construído',
                    alvo: 1,
                    lote: 9,
                    valor: storyObra(9, 1),
                    rosto: 'determinada',
                    fala: 'Escudo segura, flecha decide. Um campo de arqueiros completa a nossa linha.'
                },
                {
                    texto: 'Muralha no nível 3',
                    alvo: 3,
                    lote: 12,
                    valor: storyObra(12, 3),
                    rosto: 'preocupada',
                    fala: 'O muro cresce junto com o castelo, ou o castelo vira alvo.'
                },
                {
                    ...storyCastelo(4),
                    rosto: 'neutra',
                    fala: 'No quarto nível cabem mais uma fazenda e mais uma serraria. É disso que o povo precisa.'
                }
            ],
            premio: storyPremio(1)
        },
        {
            id: 'cap3',
            arte: 9,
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
                {
                    texto: 'Duas fazendas na cidade',
                    alvo: 2,
                    lote: 17,
                    valor: (s)=>Math.min(2, unitCount(s, 5)),
                    rosto: 'neutra',
                    fala: 'Mais bocas pedem mais campo. A segunda fazenda vale por muitos níveis da primeira.'
                },
                {
                    texto: 'Soldados de infantaria treinados',
                    alvo: 60,
                    tipo: 'treinar',
                    lote: 2,
                    valor: (s)=>s.trained,
                    rosto: 'determinada',
                    fala: 'Mantenha o quartel ocupado enquanto os pedreiros trabalham. Uma fila não atrapalha a outra.'
                },
                {
                    texto: 'Criaturas vencidas',
                    alvo: 1,
                    tipo: 'caca',
                    valor: (s)=>cacaTotal(s),
                    rosto: 'preocupada',
                    fala: 'Lobos rondam a estrada. Comece pelos fracos: a tela mostra a dificuldade antes de a tropa sair.'
                },
                {
                    ...storyCastelo(5),
                    rosto: 'determinada',
                    fala: 'No quinto nível a Academia reabre. Falta pouco, {meu senhor|minha senhora}.'
                }
            ],
            premio: storyPremio(2)
        },
        {
            id: 'cap4',
            arte: 12,
            titulo: 'X. A luz da Academia',
            castelo: 5,
            abertura: {
                rosto: 'neutra',
                texto: 'Achei os livros antigos secos e inteiros. Só falta quem os abra.'
            },
            conclusao: {
                rosto: 'satisfeita',
                texto: 'Há luz na Academia até tarde. Reino que estuda não depende da sorte.'
            },
            objetivos: [
                {
                    texto: 'Academia construída',
                    alvo: 1,
                    lote: 8,
                    valor: storyObra(8, 1),
                    rosto: 'solene',
                    fala: 'Muro se ergue uma vez; saber rende todo dia. Reabra a Academia.'
                },
                {
                    texto: 'Primeiro estudo concluído',
                    alvo: 1,
                    tipo: 'estudar',
                    lote: 8,
                    valor: (s)=>sum(s.tech),
                    rosto: 'neutra',
                    fala: 'Um estudo por vez, e cada um vale para sempre. Comece pelo que alivia o que mais falta.'
                },
                {
                    texto: 'Marchas enviadas',
                    alvo: 5,
                    tipo: 'marcha',
                    valor: (s)=>s.region.dispatches,
                    rosto: 'neutra',
                    fala: 'O que falta no armazém sobra no mapa. Mande colunas a colher enquanto a obra anda.'
                },
                {
                    ...storyCastelo(6),
                    rosto: 'determinada',
                    fala: 'Com o muro no quinto nível, o castelo sobe outra vez.'
                }
            ],
            premio: storyPremio(3)
        },
        {
            id: 'cap5',
            arte: 10,
            titulo: 'XI. A névoa recua',
            castelo: 6,
            abertura: {
                rosto: 'solene',
                texto: 'Desci até a beira da névoa. Ela já não sobe o degrau. Mais dois níveis, e os terraços voltam.'
            },
            conclusao: {
                rosto: 'comemorativa',
                texto: 'Pisei nos terraços pela primeira vez em onze invernos. O carvalho me reconheceu.'
            },
            objetivos: [
                {
                    ...storyCastelo(7),
                    rosto: 'determinada',
                    fala: 'O recinto está quase cheio. Agora crescemos para cima: Academia, campos e castelo.'
                },
                {
                    texto: 'Hospital no nível 4',
                    alvo: 4,
                    lote: 3,
                    valor: storyObra(3, 4),
                    rosto: 'preocupada',
                    fala: 'Quem vai entrar na névoa quer saber se há leito na volta. Amplie o hospital e a tenda.'
                },
                {
                    ...storyCastelo(RULES.territorio.regioes[1].castelo),
                    rosto: 'solene',
                    fala: 'Falta um degrau. Muralha firme, leitos prontos, e a névoa solta os terraços.'
                }
            ],
            premio: storyPremio(4)
        },
        {
            id: 'cap6',
            arte: 11,
            titulo: 'XII. A cidade inteira',
            castelo: RULES.territorio.regioes[1].castelo,
            abertura: {
                rosto: 'determinada',
                texto: 'Os terraços são nossos. Falta a baixada, com os lagos e o velho portão.'
            },
            conclusao: {
                rosto: 'comemorativa',
                texto: 'A Coroa ainda não tem dono. Mas hoje, no vale, já se diz o seu nome sem baixar a voz.'
            },
            objetivos: [
                {
                    texto: 'Construções nos Terraços do Carvalho',
                    alvo: 2,
                    tipo: 'terraco',
                    valor: (s)=>(s.layout || []).filter((p)=>cityLot(p)?.regiao === 2).length,
                    rosto: 'satisfeita',
                    fala: 'Terreno vazio não rende. Erga duas obras nos terraços: fazenda, tenda ou o que mais lhe falta.'
                },
                {
                    texto: 'Embaixada construída',
                    alvo: 1,
                    lote: 14,
                    valor: storyObra(14, 1),
                    rosto: 'neutra',
                    fala: 'Outros senhores vão querer conversar, e nem todos com espada. Dê-lhes uma embaixada.'
                },
                {
                    ...storyCastelo(RULES.territorio.regioes[2].castelo),
                    rosto: 'solene',
                    fala: 'Dois níveis, {meu senhor|minha senhora}, e a cidade inteira volta a ver o sol.'
                }
            ],
            premio: storyPremio(5)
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
    dica_livre: (s)=>s.story?.tutorial === 'concluido' && s.levels[0] >= STORY_GUIA_ATE && s.levels[0] <= STORY_GUIA_ATE + 1,
    dica_expansao: (s)=>s.levels[0] === RULES.territorio.regioes[1].castelo - 1,
    dica_recinto: (s)=>s.levels[0] >= 4 && s.levels[0] < RULES.territorio.regioes[1].castelo && !!s.layout && !lotesLivres(s, 'produtivo'),
    dica_identidade: (s)=>s.perfil && !s.perfil.registrado && s.perfil.convite,
    dica_correio: (s)=>(s.post || []).some(postPendente),
    dica_cronica: (s)=>storyCronicaPronta(s),
    dica_hospital: (s)=>sum(s.hurt) > 0 && !s.levels[3] && s.levels[0] >= 2,
    dica_curar: (s)=>sum(s.hurt) > 0 && s.levels[3] > 0 && !s.jobs.some((j)=>j.kind === 'heal'),
    dica_mochila: (s)=>Object.keys(s.inventory || {}).length > 0,
    dica_acelerar: (s)=>storyPrecisaAcelerar(s) && itemCatalog.some((d)=>d.kind === 'speed' && itemCount(s, d.id) > 0),
    dica_vip: (s)=>s.vip && vipView(s).diarioDisponivel,
    dica_patio: (s)=>s.levels[0] >= 2 && sum(s.army) >= 20,
    dica_coleta: (s)=>s.levels[0] >= 3 && sum(s.army) >= 20 && s.region.dispatches < 3 && !s.jobs.some((j)=>j.p),
    dica_vip_filas: (s)=>s.vip && vipAtivo(s) && s.levels[0] >= 2 && s.jobs.some((j)=>j.kind === 'train' || j.kind === 'heal'),
    dica_protecao: (s)=>s.levels[0] >= 3 && s.levels[0] < PVP.casteloMinimo,
    dica_pesquisa: (s)=>s.levels[8] > 0 && !sum(s.tech) && !s.jobs.some((j)=>j.kind === 'tech'),
    dica_arvore: (s)=>s.levels[8] >= 3 && sum(s.tech) >= 3,
    dica_marcha: (s)=>s.levels[0] >= 3 && s.region.dispatches >= 2 && s.jobs.some((j)=>j.p && j.kind === 'out' && j.end - s.t > 20000),
    dica_busca: (s)=>s.levels[0] >= CACA.castelo && s.won,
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
        capitulos: [],
        regioes: []
    };
}
const storyRegioes = (s)=>REGIOES.filter((r)=>r.id > 1 && regiaoAberta(r.id, s.levels[0])).map((r)=>r.id);
const storyExpansao = (s)=>s.story ? storyRegioes(s).find((id)=>!(s.story.regioes || []).includes(id)) || 0 : 0;
function storyFrom(s) {
    return !s.pioneer || storyJogou(s) ? {
        ...storyNew(),
        prologo: true,
        tutorial: 'pulado',
        premio: true,
        regioes: storyRegioes(s)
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
    if (x.versao === undefined) {
        if (STORY_ANTIGOS.every((id)=>x.feitos.includes(id))) marca('acampamento');
        if (x.prologo || x.feitos.length || storyJogou(s)) {
            marca('identidade');
            x.prologo = true;
        }
    }
    if (x.feitos.includes('castelo')) marca('recinto');
    x.regioes = storyRegioes(s);
    x.versao = STORY_VERSAO;
}
function validStory(x) {
    const textos = (a)=>Array.isArray(a) && a.every((v)=>typeof v === 'string') && new Set(a).size === a.length;
    return !!x && x.versao === STORY_VERSAO && typeof x.prologo === 'boolean' && STORY_ESTADOS.includes(x.tutorial) && typeof x.premio === 'boolean' && textos(x.feitos) && textos(x.capitulos) && Array.isArray(x.regioes) && new Set(x.regioes).size === x.regioes.length && Array.from(x.regioes).every((n)=>Number.isInteger(n) && n > 1 && n <= REGIOES.length) && (x.semGuia === undefined || typeof x.semGuia === 'boolean') && (x.pacote === undefined || typeof x.pacote === 'boolean') && (x.semDicas === undefined || typeof x.semDicas === 'boolean') && (x.soEssencial === undefined || typeof x.soEssencial === 'boolean') && (x.conselhos === undefined || validConselhos(x.conselhos)) && (x.marcos === undefined || validConselhoMarcos(x.marcos)) && (x.historico === undefined || validHistorico(x.historico));
}
const storyDone = (s, feitos, id)=>feitos.includes(id) || !!STORY_FEITO[id]?.(s);
function storyMark(s, id) {
    if (s.story && !s.story.feitos.includes(id)) s.story.feitos.push(id);
}
const storyPassos = STORY.passos.filter((p)=>p.tipo !== 'cerimonia');
function storySync(s) {
    perfilMarcos(s);
    if (!s.story) return;
    for (const p of storyPassos)if (storyDone(s, s.story.feitos, p.id)) storyMark(s, p.id);
    if (s.story.feitos.includes('castelo')) storyMark(s, 'recinto');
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
    ].some((n, i)=>i === k && itemCatalog.reduce((v, d)=>v + (d.id.startsWith(n) ? d.amount * itemCount(s, d.id) : 0), 0) >= Math.max(1, falta[i] * .05)) || itemCount(s, 'supplies') > 0 && k < 3) return dado('mochila', 'mochila');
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
function storyColeta(s, k = -1) {
    const livre = (p)=>inRealm(p) && !(s.used[String(p)] > s.t) && (k < 0 ? tile(p).k >= 0 && tile(p).k < 4 : tile(p).k === k) && nodeStock(s, p, s.t) >= 50 && !pontoOcupado(s, p);
    const perto = (p)=>Math.hypot(p[0] - s.base[0], p[1] - s.base[1]);
    if (k < 1 && livre(starterWood) && perto(starterWood) <= 12) return starterWood.slice();
    let melhor = null;
    for(let dx = -12; dx <= 12; dx++)for(let dy = -12; dy <= 12; dy++){
        const p = [
            s.base[0] + dx,
            s.base[1] + dy
        ];
        if (livre(p) && (!melhor || perto(p) < perto(melhor))) melhor = p;
    }
    return melhor || (k < 0 ? starterWood.slice() : null);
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
    const cabe = armySpace(s);
    const treinar = (n, chave)=>!s.levels[2] ? storyObraRumo(s, 2, 1) : !treino && cabe < n ? storyObraRumo(s, 16, s.levels[16] + 1) : treino ? {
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
    const posto = primeiroPosto(s), alvo = p.acao === 'attack' ? posto : storyColeta(s), colunas = storyMarchas(s), minha = colunas.find((j)=>j.kind !== 'back' && (p.acao !== 'attack' || same(j.p, posto))) || colunas[0];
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
function storyLicaoEstado(s, o) {
    const passo = (p)=>storyPassoEstado(s, p);
    if (o.tipo === 'treinar') {
        if (!s.levels[2]) return storyObraRumo(s, 2, 1);
        const n = Math.max(1, Math.min(o.alvo - s.trained, trainingLimit(s, 0), 20));
        return armySpace(s) < n ? storyObraRumo(s, 0, s.levels[0] + 1) : {
            ...passo({
                tipo: 'treinar',
                minimo: s.trained + n
            })
        };
    }
    if (o.tipo === 'estudar') {
        if (!s.levels[8]) return storyObraRumo(s, 8, 1);
        const j = s.jobs.find((j)=>j.kind === 'tech');
        if (j) return {
            estado: 'andamento',
            chave: 'estudo',
            alvo: 'fila:' + j.id,
            fim: j.end
        };
        const k = research.map((_, k)=>k).filter((k)=>s.tech[k] < researchLimit(s, k) && !researchMissing(s, k).length).sort((a, b)=>sum(techPlan(s, a).cost) - sum(techPlan(s, b).cost))[0];
        return k === undefined ? storyObraRumo(s, 8, s.levels[8] + 1) : storyApoio(s, techPlan(s, k).cost) || {
            estado: 'pronto',
            alvo: 'pesquisa'
        };
    }
    if (o.tipo === 'caca') {
        const m = conselhoCaca(s);
        if (m) return {
            estado: 'pronto',
            alvo: 'caca:' + m.p
        };
        const minha = storyMarchas(s)[0];
        if (minha) return {
            estado: 'andamento',
            chave: minha.kind === 'back' ? 'voltando' : minha.kind === 'hold' ? 'coletando' : 'indo',
            alvo: 'fila:' + minha.id,
            fim: minha.end
        };
        return sum(s.army) < 40 && s.levels[2] ? passo({
            tipo: 'treinar',
            minimo: s.trained + Math.max(1, Math.min(40 - sum(s.army), trainingLimit(s, 0)))
        }) : {
            estado: 'pronto',
            alvo: 'busca'
        };
    }
    if (o.tipo === 'marcha') return passo({
        tipo: 'marcha',
        acao: 'gather',
        minimo: 10
    });
    if (o.tipo === 'terraco') {
        const i = [
            17,
            18,
            1,
            26,
            27,
            16,
            52,
            53,
            3,
            43,
            14,
            POCO
        ].find((i)=>!parcelActive(s, i) && !castleLock(s, i) && !plan(s, i).req.length && cityLot(suggestParcel(s, i))?.regiao === 2);
        return i === undefined ? {
            estado: 'pronto',
            alvo: 'construir'
        } : storyObraRumo(s, i, 1);
    }
    return storyRende(s, storyObraRumo(s, o.lote, o.alvo));
}
function storyRende(s, e) {
    if (e.chave !== 'espera' || e.fim < s.t + 1800000) return e;
    const k = e.falta.findIndex((v)=>v > 0), tropa = Math.min(sum(s.army), marchSize(s));
    if (tropa >= 10 && !storyMarchas(s).length) {
        const p = storyColeta(s, k);
        if (p) return {
            ...e,
            chave: 'colher',
            alvo: 'marcha:' + p,
            fim: undefined,
            acao: 'gather'
        };
    }
    if (s.jobs.filter((j)=>j.kind === 'build').length < buildLimit(s)) {
        const i = slotsOf([
            1,
            5,
            6,
            7
        ][k]).filter((i)=>s.levels[i] && s.levels[i] < s.levels[0]).sort((a, b)=>s.levels[a] - s.levels[b])[0];
        if (i !== undefined) {
            const p = plan(s, i);
            if (!p.req.length && p.cost.every((v, q)=>v <= s.r[q])) return {
                ...e,
                chave: 'produzir',
                alvo: 'lote:' + i,
                fim: undefined,
                obra: names[i]
            };
        }
    }
    return e;
}
function storyObraRumo(s, i, n) {
    const x = nextInvestment(s, i);
    if (!x) return {
        estado: 'pronto',
        alvo: 'lote:' + i
    };
    const e = storyPassoEstado(s, {
        tipo: 'construir',
        lote: x.i
    });
    const obra = x.i === 0 ? 'castelo no nível ' + (s.levels[0] + 1) : s.levels[x.i] ? names[x.i] + ' no nível ' + (s.levels[x.i] + 1) : 'construir ' + names[x.i];
    if (!s.levels[x.i] && s.layout && x.i !== 12 && e.estado === 'pronto' && suggestParcel(s, x.i) === null) return {
        estado: 'falta',
        chave: 'livre',
        alvo: 'lote:0',
        bloqueio: 'sem lote para ' + names[x.i]
    };
    return x.i === i && (i || n === s.levels[0] + 1) ? e : e.chave ? e : {
        ...e,
        chave: 'antes',
        obra
    };
}
function storyLicao(s) {
    if (s.story?.semGuia) return null;
    const q = storyObjetivo(s);
    if (!q || s.levels[0] < STORY_GUIA_ATE) return q;
    return q.alvo === 'cronica' && STORY.capitulos.find((c)=>c.id === q.capitulo.id).castelo < STORY_GUIA_ATE ? q : null;
}
function storyObjetivo(s) {
    const x = s.story;
    if (!x || x.tutorial !== 'concluido') return null;
    const n = STORY.capitulos.findIndex((c)=>!x.capitulos.includes(c.id));
    if (n < 0 || s.levels[0] < STORY.capitulos[n].castelo) return null;
    const c = STORY.capitulos[n], k = c.objetivos.findIndex((o)=>o.valor(s) < o.alvo), o = c.objetivos[k];
    const e = o ? storyLicaoEstado(s, o) : {
        estado: 'pronto',
        alvo: 'cronica'
    }, apoio = e.chave ? STORY.apoio[e.chave] : null;
    const troca = (t)=>tratar(s, t.replace(/\{recurso\}/g, e.recurso || '').replace(/\{obra\}/g, e.obra || ''));
    const [numero, titulo] = c.titulo.split('. '), inicial = (t)=>t.charAt(0).toUpperCase() + t.slice(1);
    return {
        passo: c.id + ':' + (o ? k : 'fim'),
        tipo: o?.tipo || (o ? 'construir' : 'cronica'),
        cronica: true,
        indice: o ? k : c.objetivos.length,
        total: c.objetivos.length + 1,
        capitulo: {
            id: c.id,
            numero,
            titulo
        },
        estado: e.estado,
        chave: e.chave || '',
        alvo: e.alvo,
        fim: e.fim,
        falta: e.falta,
        bloqueio: e.bloqueio,
        acao: e.acao || (o?.tipo === 'marcha' ? 'gather' : undefined),
        rosto: apoio && e.chave !== 'antes' ? apoio.rosto : o?.rosto || c.conclusao.rosto,
        texto: o ? troca(e.chave === 'antes' ? o.fala : apoio?.texto || o.fala) : troca(STORY.dicas.find((d)=>d.id === 'dica_cronica').texto),
        objetivo: inicial(troca(apoio?.objetivo || (o ? o.texto + (o.alvo > 1 && o.lote !== 0 ? ' · ' + Math.min(o.alvo, o.valor(s)) + ' de ' + o.alvo : '') : 'Receba o prêmio do capítulo'))),
        meta: o?.texto || c.titulo
    };
}
const storyGuia = (s)=>s.story?.tutorial === 'ativo' ? storySituacao(s) : storyLicao(s);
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
    const dica = x.tutorial === 'ativo' || x.semDicas || x.soEssencial ? null : STORY.dicas.find((d)=>!x.feitos.includes(d.id) && STORY_DICA[d.id](s))?.id || null;
    return {
        dica,
        dicas: !x.semDicas,
        conselhos: x.semDicas ? 0 : x.soEssencial ? 1 : 2,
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
    premiarAteLimite(s, 'speed30', premio.acelerador);
    credit(s, premio.recursos.slice(), causa);
}
function storyOrder(s, { op, id, ids, n }) {
    const x = s.story;
    check(x, 'REQUIREMENT');
    if (op === 'prologo') x.prologo = true;
    else if (op === 'visto') {
        check(id === 'recinto' || STORY.passos.some((p)=>p.id === id && p.tipo === 'ver') || STORY.dicas.some((d)=>d.id === id), 'INVALID');
        storyMark(s, id);
    } else if (op === 'conselho') conselhoMarcar(s, id);
    else if (op === 'lidas') {
        check(Array.isArray(ids) && ids.length > 0 && ids.length <= 40 && new Set(ids).size === ids.length, 'INVALID');
        for (const q of ids)conselhoMarcar(s, q);
    } else if (op === 'dicas') {
        if (n === undefined) n = x.semDicas ? 2 : 0;
        check([
            0,
            1,
            2
        ].includes(n), 'INVALID');
        delete x.semDicas;
        delete x.soEssencial;
        if (n === 0) x.semDicas = true;
        if (n === 1) x.soEssencial = true;
    } else if (op === 'pular') {
        if (x.tutorial === 'ativo') {
            x.tutorial = 'pulado';
            x.premio = true;
            vipConceder(s);
        } else if (x.tutorial === 'concluido') x.semGuia = true;
    } else if (op === 'retomar') {
        delete x.semGuia;
        if (x.tutorial === 'pulado') {
            x.tutorial = 'ativo';
            storySync(s);
        }
    } else if (op === 'expansao') {
        check(Number.isInteger(n) && n === storyExpansao(s), 'REQUIREMENT');
        x.regioes = [
            ...x.regioes,
            n
        ];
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
        capitulos: STORY.capitulos.map((c)=>c.id),
        regioes: REGIOES.slice(1).map((r)=>r.id)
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
    dicaMs: 600000,
    dicas: 3,
    orientaMs: 3000000,
    lendaMs: 5400000,
    repeteMs: 72000000,
    historico: 30,
    eventoMs: 21600000
};
const REINADO_FASES = [
    {
        de: 1,
        ate: 5,
        nome: 'Reconstrução'
    },
    {
        de: 6,
        ate: 10,
        nome: 'Expansão'
    },
    {
        de: 11,
        ate: 20,
        nome: 'Estratégia'
    },
    {
        de: 21,
        ate: 30,
        nome: 'Maestria'
    },
    {
        de: 31,
        ate: 40,
        nome: 'Império'
    }
];
const CONSELHO_CASTELO = {
    6: {
        texto: 'O castelo passou do sexto nível. Acabou o tempo de juntar telha; agora olhamos para fora do muro, {meu senhor|minha senhora}.',
        alvo: 'mapa',
        acao: 'Abrir mapa'
    },
    9: {
        texto: 'Os terraços já dão pão. Olho a baixada toda manhã, {meu senhor|minha senhora}: falta um nível para a névoa soltar os lagos.',
        alvo: 'lote:0',
        acao: 'Ver castelo'
    },
    11: {
        texto: 'Já não somos um reino pequeno. Daqui em diante, cada obra pede escolha: celeiro cheio ou lança afiada.',
        alvo: 'pesquisa',
        acao: 'Ver Academia'
    },
    13: {
        texto: 'Um menino me perguntou onde ficava a névoa. Tive de apontar o lugar. Ele achou que eu inventava.',
        alvo: 'mapa',
        acao: 'Abrir mapa'
    },
    16: {
        texto: 'Do alto da torre nova vi três estradas ao mesmo tempo. Quem enxerga longe escolhe por onde o inimigo virá.',
        alvo: 'lote:13',
        acao: 'Ver farol'
    },
    18: {
        texto: 'Reerguemos casas; agora erguemos costumes. Há feira às quintas, e ninguém pediu licença. Bom sinal.',
        alvo: 'alianca',
        acao: 'Ver alianças'
    },
    21: {
        texto: 'Os mestres da Academia pediram audiência. Dizem que há saberes que só um castelo como o nosso sustenta.',
        alvo: 'pesquisa',
        acao: 'Ver Academia'
    },
    23: {
        texto: 'A pedra do muro novo veio da nossa pedreira, cortada por filhos daqui. O velho rei não podia dizer o mesmo.',
        alvo: 'lote:12',
        acao: 'Ver muralha'
    },
    26: {
        texto: 'Há capitães que envelheceram ao seu lado. Dê a eles tropa melhor, não apenas mais tropa.',
        alvo: 'treinar',
        acao: 'Ver Quartel'
    },
    28: {
        texto: 'Dormi uma noite inteira, {meu senhor|minha senhora}. Faz trinta anos que isso não acontecia. A guarda sabe o que faz.',
        alvo: 'protecao',
        acao: 'Ver defesa'
    },
    31: {
        texto: 'Os outros senhores já não perguntam se {o senhor|a senhora} pode. Perguntam se quer. Use isso com calma.',
        alvo: 'mapa',
        acao: 'Abrir mapa'
    },
    33: {
        texto: 'Chegam mestres de longe só para medir as nossas torres. Deixo que meçam. Copiar leva tempo; nós não paramos.',
        alvo: 'lote:0',
        acao: 'Ver castelo'
    },
    36: {
        texto: 'Poucas casas chegaram a esta altura. O que se decide neste salão agora pesa em províncias inteiras.',
        alvo: 'perfil',
        acao: 'Ver perfil'
    },
    38: {
        texto: 'Se me perguntarem o que {o senhor|a senhora} fez de maior, direi: ficou. O resto veio pedra por pedra.',
        alvo: 'perfil',
        acao: 'Ver perfil'
    },
    40: {
        texto: 'Havia uma raiz no meio deste salão. Hoje, três guildas esperam à porta. Que obra deixaremos ao reino, {meu senhor|minha senhora}?',
        alvo: 'legado',
        acao: 'Escolher obra'
    }
};
const conselhoCarta = (w, id, serve)=>(w.mail || []).find((m)=>w.t - m.t < CONSELHO_RITMO.eventoMs && m.t > (conselhoVisto(w, id) ?? -1) && serve(m));
const cartaVenceu = (m)=>!m.defending && (m.battle?.win || /vencida|vitorioso|vitoriosa|conquistad/i.test(m.title || ''));
const cartaBaixas = (m)=>Array.isArray(m.original) ? sum(m.original) - sum(m.a || []) : 0;
function conselhoFalta(w) {
    if (!conselhoLivre(w) || w.levels[0] >= MAX_LEVEL) return null;
    const x = nextInvestment(w, 0);
    if (!x || x.inProgress || x.d.req.length) return null;
    let pior = null;
    for(let k = 0; k < 4; k++){
        const falta = x.d.cost[k] - w.r[k];
        if (falta <= 0) continue;
        const horas = falta / Math.max(1, rate(w, k));
        if (!pior || horas > pior.horas) pior = {
            i: x.i,
            k,
            falta,
            horas
        };
    }
    return pior;
}
const conselhoProdutor = [
    1,
    5,
    6,
    7
];
function conselhoMarco(s, tipo, i) {
    if (!s.story) return;
    if (tipo === 'castelo' && !CONSELHO_CASTELO[s.levels[0]]) return;
    if (tipo === 'estudo') {
        const n = s.tech[i];
        if (n !== 1 && n % 5 && n < (i >= 16 ? ACADEMIA[i].maximo : 10)) return;
    }
    s.story.marcos = {
        ...s.story.marcos || {},
        [tipo]: [
            tipo === 'castelo' ? s.levels[0] : i,
            s.t
        ]
    };
}
const conselhoFeito = (w, tipo, id)=>{
    const m = w.story?.marcos?.[tipo];
    return m && m[1] > (conselhoVisto(w, id) ?? -1) && w.t - m[1] < 864000000 ? m : null;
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
        const nota = Math.hypot(dx, dy) - t.l + w.r[t.k] / Math.max(1, limiteLocal(w, t.k)) * 6;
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
        essencial: true,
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
        essencial: true,
        repeteMs: 1200000,
        quando: (w)=>ataquesAosPontos(w)[0],
        texto: (w, x)=>'Há uma coluna indo para o nosso ponto de ' + goods[tile(x.j.p).k].toLowerCase() + '. Chame a tropa de volta ou deixe que ela resista.',
        alvo: ()=>'marchas',
        acao: 'Ver marchas'
    },
    {
        id: 'atacados',
        tema: 'Defesa',
        rosto: (w, m)=>/saqueada/.test(m.title) ? 'preocupada' : 'satisfeita',
        essencial: true,
        repeteMs: 600000,
        quando: (w)=>conselhoCarta(w, 'atacados', (m)=>m.defending),
        texto: (w, m)=>/saqueada/.test(m.title) ? 'Entraram no pátio, {meu senhor|minha senhora}. ' + (sum(w.hurt) ? 'Primeiro os feridos, depois o muro. ' : 'Primeiro o muro. ') + 'Vingança pode esperar; reparo, não.' : 'O muro segurou e eles voltaram com menos gente. Leia o relatório: diz de onde vieram.',
        alvo: ()=>'correio',
        acao: 'Ver relatório'
    },
    {
        id: 'derrota',
        tema: 'Batalha',
        rosto: 'preocupada',
        essencial: true,
        repeteMs: 600000,
        quando: (w)=>conselhoCarta(w, 'derrota', (m)=>!m.defending && !cartaVenceu(m) && sum(m.original || []) >= 40 && cartaBaixas(m) >= sum(m.original) * .3),
        texto: [
            (w, m)=>'Perdemos ' + cartaBaixas(m).toLocaleString('pt-BR') + ' dos que mandamos. Não repita a investida com a mesma tropa: veja o relatório e mude a formação.',
            ()=>'Já perdi batalha por pressa, {meu senhor|minha senhora}. Um batedor na frente teria custado bem menos do que isto.'
        ],
        alvo: ()=>'correio',
        acao: 'Ver relatório'
    },
    {
        id: 'vitoria',
        tema: 'Batalha',
        rosto: 'comemorativa',
        repeteMs: 14400000,
        quando: (w)=>conselhoCarta(w, 'vitoria', (m)=>cartaVenceu(m) && sum(m.guard || []) >= Math.max(60, (sum(w.army) + sum(w.hurt)) * .12)),
        texto: [
            (w, m)=>'Vitória contra ' + sum(m.guard).toLocaleString('pt-BR') + ' inimigos. Mandei tocar os sinos, mas deixe os homens dormirem antes da próxima.',
            ()=>'Ouvi os cantos antes de ver os estandartes. Foi uma boa vitória; confira o que trouxeram e quem precisa de leito.'
        ],
        alvo: ()=>'correio',
        acao: 'Ver relatório'
    },
    {
        id: 'castelo_novo',
        tema: 'Reinado',
        rosto: 'comemorativa',
        repeteMs: 0,
        quando: (w)=>{
            const m = conselhoFeito(w, 'castelo', 'castelo_novo');
            return m && m[0] === w.levels[0] ? m : null;
        },
        texto: (w, m)=>CONSELHO_CASTELO[m[0]].texto,
        alvo: (w, m)=>CONSELHO_CASTELO[m[0]].alvo,
        acao: 'Continuar'
    },
    {
        id: 'estudo_feito',
        tema: 'Pesquisa',
        rosto: 'satisfeita',
        repeteMs: 0,
        quando: (w)=>w.jobs.some((j)=>j.kind === 'tech') ? null : conselhoFeito(w, 'estudo', 'estudo_feito'),
        texto: [
            (w, m)=>'Os estudiosos terminaram ' + research[m[0]][0] + ', nível ' + w.tech[m[0]] + '. A mesa ficou vazia: convém escolher o próximo estudo.',
            (w, m)=>research[m[0]][0] + ' chegou ao nível ' + w.tech[m[0]] + '. Vi o mestre dormindo sobre os livros; acorde-o com trabalho novo.'
        ],
        alvo: ()=>'pesquisa',
        acao: 'Pesquisar'
    },
    {
        id: 'leitos',
        tema: 'Tropas',
        rosto: 'preocupada',
        essencial: true,
        repeteMs: 14400000,
        quando: (w)=>{
            const cama = beds(w), n = sum(w.hurt) + sum(w.jobs.flatMap((j)=>j.kind === 'heal' ? j.a : []));
            return w.levels[3] > 0 && sum(w.hurt) > 0 && n >= cama * .8 ? {
                cama,
                n
            } : null;
        },
        texto: [
            (w, x)=>'O hospital tem ' + x.n.toLocaleString('pt-BR') + ' feridos para ' + x.cama.toLocaleString('pt-BR') + ' leitos. Quem cair agora pode não achar cama. Cure antes de marchar.',
            ()=>'Faltam leitos, {meu senhor|minha senhora}. Cure os que lá estão ou amplie o hospital antes da próxima batalha.'
        ],
        alvo: ()=>'hospital',
        acao: 'Ver hospital'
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
        essencial: true,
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
        texto: [
            (w)=>'Temos ' + sum(w.hurt).toLocaleString('pt-BR') + ' feridos no hospital. Curar custa menos que treinar de novo.',
            (w)=>sum(w.hurt).toLocaleString('pt-BR') + ' dos nossos esperam tratamento. Um soldado curado já sabe marchar; um recruta, não.',
            (w)=>sum(w.hurt) >= sum(w.army) * .3 ? 'Há feridos demais para a tropa que nos resta de pé. Segure as marchas por hoje e esvazie o hospital.' : 'Passei pelo hospital hoje cedo. Há homens prontos para voltar; falta só a sua ordem.'
        ],
        alvo: ()=>'hospital',
        acao: 'Curar'
    },
    {
        id: 'terraco',
        tema: 'Construções',
        rosto: 'satisfeita',
        repeteMs: 86400000,
        quando: (w)=>{
            if (!w.layout || !conselhoLivre(w) || regioesAbertas(w.levels[0]) < 2 || w.levels[0] > 12) return null;
            const i = names.map((_, i)=>i).find((i)=>i && i !== 12 && !parcelActive(w, i) && !castleLock(w, i) && !plan(w, i).req.length && plan(w, i).cost.every((v, k)=>v <= w.r[k]) && cityLot(suggestParcel(w, i))?.regiao > 1);
            return i === undefined ? null : {
                i,
                r: REGIOES[cityLot(suggestParcel(w, i)).regiao - 1]
            };
        },
        texto: (w, x)=>'Há terreno limpo em ' + x.r.nome + ' e temos com que erguer ' + names[x.i] + '. Terra parada vira mato outra vez.',
        alvo: (w, x)=>'lote:' + x.i,
        acao: 'Ver terreno'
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
            ].find((k)=>w.r[k] > x.d.cost[k] * 3 && w.r[k] > limiteLocal(w, k) * .3);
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
        id: 'obra_legado',
        tema: 'Legado',
        rosto: 'solene',
        repeteMs: 604800000,
        quando: (w)=>w.levels[0] === 40 && RULES.legado.projetos.some((p, i)=>legadoPlano(w, i).disponivel),
        texto: (w)=>sum(w.hurt) > 0 ? 'Temos feridos na cidade. Se reunirmos o custo da Casa dos cirurgiões, o próximo tratamento terminará mais cedo.' : 'Há reservas para uma obra da Coroa. Podemos abrir a estrada aos mercadores, acolher os cirurgiões ou chamar os mestres.',
        alvo: ()=>'legado',
        acao: 'Ver as obras'
    },
    {
        id: 'armazem',
        tema: 'Recursos',
        rosto: 'neutra',
        quando: (w)=>w.levels[0] >= 3 && w.r.findIndex((v, k)=>v >= limiteLocal(w, k) * .95) + 1,
        texto: [
            (w, x)=>'Quase não há espaço para recolher ' + goods[x - 1].toLowerCase() + '. Use o estoque nas obras ou amplie o armazém.',
            (w, x)=>'Os lotes de ' + goods[x - 1].toLowerCase() + ' vão encher. Troque o excedente no mercado antes de recolher mais.'
        ],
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
        texto: [
            ()=>'O quartel está em silêncio. Um lote de soldados hoje evita aperto amanhã.',
            ()=>'Os recrutas jogam dados porque ninguém lhes deu lança. Ponha o quartel para trabalhar.',
            (w)=>'Temos ' + sum(w.army).toLocaleString('pt-BR') + ' em armas e lugar para mais. Treinar enquanto se espera obra não atrasa nada.'
        ],
        alvo: ()=>'treinar',
        acao: 'Treinar'
    },
    {
        id: 'estudo',
        tema: 'Pesquisa',
        rosto: 'neutra',
        repeteMs: 43200000,
        quando: (w)=>w.levels[8] > 0 && sum(w.tech) > 0 && !w.jobs.some((j)=>j.kind === 'tech') && research.some((_, i)=>w.tech[i] < researchLimit(w, i) && !techPlan(w, i).req?.length && techPlan(w, i).cost.every((v, k)=>v <= w.r[k])),
        texto: [
            ()=>'A Academia está sem estudo em andamento, e temos com que pagar o próximo.',
            ()=>'Passei pela Academia e encontrei velas apagadas. Um estudo por vez, mas sempre um.'
        ],
        alvo: ()=>'pesquisa',
        acao: 'Pesquisar'
    },
    {
        id: 'producao',
        tema: 'Recursos',
        rosto: 'neutra',
        repeteMs: 43200000,
        quando: (w)=>{
            const x = conselhoFalta(w);
            if (!x || x.horas < 8) return null;
            const i = conselhoProdutor[x.k];
            if (!w.levels[i]) return null;
            const l = slotsOf(i).filter((n)=>w.levels[n] > 0).sort((a, b)=>w.levels[a] - w.levels[b])[0];
            return w.levels[l] < w.levels[0] && !w.jobs.some((j)=>j.kind === 'build' && j.i === l) ? {
                ...x,
                l
            } : null;
        },
        texto: [
            (w, x)=>'Produzimos pouca ' + goods[x.k].toLowerCase() + ' para o que queremos erguer. Ampliar ' + names[x.l] + ' rende todos os dias.',
            (w, x)=>'A próxima obra espera por ' + goods[x.k].toLowerCase() + '. Se continuar assim, sempre vai esperar. Comece por ' + names[x.l] + '.'
        ],
        alvo: (w, x)=>'construcao:' + x.l,
        acao: 'Ver construção'
    },
    {
        id: 'falta',
        tema: 'Recursos',
        rosto: 'neutra',
        repeteMs: 28800000,
        quando: (w)=>{
            const x = conselhoFalta(w);
            return x && x.horas >= 1 && w.levels[0] >= 2 ? x : null;
        },
        texto: (w, x)=>'Faltam ' + Math.ceil(x.falta).toLocaleString('pt-BR') + ' de ' + goods[x.k].toLowerCase() + ' para ' + (x.i ? names[x.i] : 'o castelo') + '. ' + (sum(w.army) >= 20 ? 'Uma coluna de coleta encurta essa espera.' : 'O recolhimento de hoje já ajuda.'),
        alvo: (w)=>sum(w.army) >= 20 ? 'mapa' : 'recursos',
        acao: 'Ver onde há'
    },
    {
        id: 'marchas_livres',
        tema: 'Marchas',
        rosto: 'determinada',
        repeteMs: 36000000,
        quando: (w)=>{
            const n = marchLimit(w) - w.jobs.filter((j)=>j.p).length;
            return w.levels[0] >= 6 && n >= 2 && n === marchLimit(w) && sum(w.army) >= 120 ? {
                n
            } : null;
        },
        texto: [
            (w, x)=>'Podemos manter ' + x.n + ' marchas na estrada e não há nenhuma. Tropa parada come o mesmo que tropa que trabalha.',
            (w, x)=>'Nenhuma coluna saiu hoje, {meu senhor|minha senhora}. Duas a colher e uma de sobreaviso seria o meu arranjo.'
        ],
        alvo: ()=>'mapa',
        acao: 'Abrir mapa'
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
        id: 'l_ferreiro',
        de: 7,
        ate: 18,
        texto: 'A ferreira nova assobia enquanto malha. Perguntei a música. Disse que inventa, e que o ferro gosta de novidade.'
    },
    {
        id: 'l_sentinela',
        de: 9,
        ate: 22,
        texto: 'Um sentinela me saudou pelo nome do meu pai. Não corrigi. Há enganos que a gente aceita de bom grado.'
    },
    {
        id: 'l_escola',
        de: 13,
        ate: 26,
        texto: 'Vi meninos copiando mapas na Academia. Um deles desenhou o nosso castelo maior que o reino. Guardei a folha.'
    },
    {
        id: 'l_cartas',
        de: 18,
        ate: 32,
        texto: 'Chegam cartas pedindo conselho ao nosso reino. Há quinze anos, éramos nós que escrevíamos, e ninguém respondia.'
    },
    {
        id: 'l_joelho',
        de: 22,
        texto: 'O joelho avisa da chuva melhor que o farol. Se me vir sentado, {meu senhor|minha senhora}, é estratégia.'
    },
    {
        id: 'l_veteranos',
        de: 24,
        texto: 'Os veteranos da primeira muralha se reúnem toda lua cheia. Este ano faltaram dois. Brindamos com o copo deles.'
    },
    {
        id: 'l_retrato',
        de: 28,
        texto: 'Quiseram pintar o meu retrato para a galeria. Pedi que pintassem o poço. Foi dali que tudo recomeçou.'
    },
    {
        id: 'l_silencio',
        de: 33,
        texto: 'Antes o silêncio da noite me fazia pegar a espada. Agora é só silêncio. Demorei a me acostumar.'
    },
    {
        id: 'l_herdeiros',
        de: 37,
        texto: 'Os meus netos perguntam como era antes. Conto a verdade: era frio, e alguém resolveu ficar.'
    },
    {
        id: 'l_capital',
        de: 15,
        texto: 'Já vi a Coroa de Ferro trocar de mãos três vezes. Quem a segurou por mais tempo foi quem menos falou dela.'
    }
];
const ORIENTACOES = [
    {
        id: 'o_colheita',
        de: 1,
        ate: 4,
        tema: 'Recursos',
        texto: 'Campo cheio não ergue parede sozinho. Sempre que passar por aqui, recolha o que as construções juntaram.',
        alvo: 'recursos',
        acao: 'Ver recursos'
    },
    {
        id: 'o_armazem',
        de: 2,
        ate: 6,
        tema: 'Recursos',
        texto: 'O armazém guarda uma parte longe das mãos de saqueador. Quanto maior ele for, mais fica conosco.',
        alvo: 'lote:4',
        acao: 'Ver armazém',
        se: (w)=>w.levels[4] > 0
    },
    {
        id: 'o_treino',
        de: 2,
        ate: 5,
        tema: 'Tropas',
        texto: 'Deixe o quartel ocupado antes de dormir. Dez lanças treinadas valem mais que cem prometidas.',
        alvo: 'treinar',
        acao: 'Treinar',
        se: (w)=>w.levels[2] > 0
    },
    {
        id: 'o_hospital',
        de: 2,
        ate: 7,
        tema: 'Tropas',
        texto: 'Quem cai e tem leito volta a lutar. Por isso o hospital cresce antes do exército, e não depois.',
        alvo: 'hospital',
        acao: 'Ver hospital',
        se: (w)=>w.levels[3] > 0
    },
    {
        id: 'o_fracos',
        de: 4,
        ate: 7,
        tema: 'Caçadas',
        texto: 'Comece pelas criaturas fracas, {meu senhor|minha senhora}. Elas ensinam a tropa a andar junta e quase não enchem o hospital.',
        alvo: 'busca',
        acao: 'Abrir busca'
    },
    {
        id: 'o_estudo_eco',
        de: 5,
        ate: 11,
        tema: 'Pesquisa',
        texto: 'Muro se ergue uma vez; saber rende todo dia. Eu começaria pelos estudos de economia e deixaria os de guerra para depois.',
        alvo: 'pesquisa',
        acao: 'Ver Academia',
        se: (w)=>slotsOf(8).some((i)=>w.levels[i] > 0)
    },
    {
        id: 'o_batedor',
        de: 6,
        ate: 12,
        tema: 'Exploração',
        texto: 'Nunca mande a coluna antes do batedor. Um homem custa pouco e conta o que há atrás da paliçada.',
        alvo: 'mapa',
        acao: 'Abrir mapa'
    },
    {
        id: 'o_classes',
        de: 6,
        ate: 12,
        tema: 'Batalha',
        texto: 'Infantaria segura cavalo, cavalo alcança arqueiro, arqueiro fura infantaria. Olhe o que espera do outro lado antes de escolher.',
        alvo: 'marchas',
        acao: 'Ver marchas'
    },
    {
        id: 'o_guarda',
        de: 7,
        ate: 13,
        tema: 'Defesa',
        texto: 'Quando o exército inteiro sai, quem fica é o porteiro. Deixe sempre gente na cidade, ou um escudo no lugar dela.',
        alvo: 'protecao',
        acao: 'Ver proteção'
    },
    {
        id: 'o_alianca',
        de: 6,
        ate: 14,
        tema: 'Alianças',
        texto: 'Um reino sozinho espera a obra. Um reino com aliados recebe ajuda dela. Orgulho não assenta pedra.',
        alvo: 'alianca',
        acao: 'Ver alianças',
        se: (w)=>w.region.clan < 0
    },
    {
        id: 'o_rumo',
        de: 11,
        ate: 18,
        tema: 'Estratégia',
        texto: 'As árvores da Academia são seis e o tempo é um só. Escolha encher celeiros ou afiar lanças, e vá até o fim antes de mudar.',
        alvo: 'pesquisa',
        acao: 'Ver Academia'
    },
    {
        id: 'o_colunas',
        de: 11,
        ate: 19,
        tema: 'Logística',
        texto: 'Duas colunas médias na coleta rendem mais que uma enorme: se uma tiver de voltar, a outra continua trabalhando.',
        alvo: 'marchas',
        acao: 'Ver marchas'
    },
    {
        id: 'o_folga',
        de: 12,
        ate: 20,
        tema: 'Batalha',
        texto: 'Vitória que enche o hospital é meia vitória. Mande tropa com folga: quem vence depressa perde menos gente.',
        alvo: 'hospital',
        acao: 'Ver hospital'
    },
    {
        id: 'o_troca',
        de: 12,
        ate: 20,
        tema: 'Recursos',
        texto: 'Não deixe um recurso sobrar enquanto falta outro. O Mercado cobra a sua parte, mas obra parada custa mais.',
        alvo: 'construcao:' + MERCADO,
        acao: 'Ver Mercado',
        se: (w)=>w.levels[MERCADO] > 0
    },
    {
        id: 'o_conjunto',
        de: 13,
        ate: 22,
        tema: 'Alianças',
        texto: 'Muro alto não se vence de um lado só. Com aliados, as colunas chegam juntas e o golpe é um.',
        alvo: 'alianca',
        acao: 'Ver aliança',
        se: (w)=>w.region.clan >= 0
    },
    {
        id: 'o_muro_farol',
        de: 14,
        ate: 22,
        tema: 'Defesa',
        texto: 'O farol diz quem vem; o muro diz se entra. Um sem o outro é meia defesa.',
        alvo: 'lote:12',
        acao: 'Ver muralha'
    },
    {
        id: 'o_mestria',
        de: 21,
        ate: 28,
        tema: 'Maestria',
        texto: 'Entre reinos do nosso tamanho, o que decide é o estudo levado ao último nível. Prefira um completo a três pela metade.',
        alvo: 'pesquisa',
        acao: 'Ver Academia'
    },
    {
        id: 'o_elite',
        de: 21,
        ate: 29,
        tema: 'Tropas',
        texto: 'Tropa melhor carrega mais, cai menos e cansa o hospital menos. Já podemos trocar número por qualidade.',
        alvo: 'treinar',
        acao: 'Ver Quartel'
    },
    {
        id: 'o_agenda',
        de: 21,
        ate: 30,
        tema: 'Administração',
        texto: 'Obra longa não precisa de vigília. Deixe a seguinte paga na agenda e os pedreiros emendam uma na outra.',
        alvo: 'construcao:0',
        acao: 'Ver castelo'
    },
    {
        id: 'o_territorio',
        de: 22,
        ate: 30,
        tema: 'Territórios',
        texto: 'Fortaleza tomada rende enquanto for nossa. Escolha as que conseguimos socorrer a tempo, e não as mais bonitas.',
        alvo: 'mapa',
        acao: 'Abrir mapa'
    },
    {
        id: 'o_chefes',
        de: 21,
        ate: 30,
        tema: 'Caçadas',
        texto: 'Os grandes chefes caem por insistência. Um golpe nosso por dia, com o vigor em dia, soma mais que uma investida desesperada.',
        alvo: 'pavilhao:chefes',
        acao: 'Ver chefes'
    },
    {
        id: 'o_capital',
        de: 31,
        ate: 40,
        tema: 'Capital',
        texto: 'Tomar a Coroa de Ferro é uma tarde de sangue. Mantê-la é uma semana de aliados acordados. Conte os aliados primeiro.',
        alvo: 'mapa',
        acao: 'Abrir mapa'
    },
    {
        id: 'o_reserva',
        de: 31,
        ate: 40,
        tema: 'Estratégia',
        texto: 'Um império se perde quando todas as colunas estão longe ao mesmo tempo. Guarde sempre uma que ninguém espere.',
        alvo: 'marchas',
        acao: 'Ver marchas'
    },
    {
        id: 'o_vizinhos',
        de: 31,
        ate: 40,
        tema: 'Defesa do reino',
        texto: 'Reino pequeno que confia em nós vigia a nossa fronteira de graça. Proteger vizinho também é muralha.',
        alvo: 'alianca',
        acao: 'Ver aliança'
    },
    {
        id: 'o_inimigo',
        de: 32,
        ate: 40,
        tema: 'Prestígio',
        texto: 'Escolha com cuidado a quem dá a honra de ser seu inimigo, {meu senhor|minha senhora}. Metade deles só quer ser visto.',
        alvo: 'perfil',
        acao: 'Ver perfil'
    },
    {
        id: 'o_legado',
        de: 34,
        ate: 40,
        tema: 'Legado',
        texto: 'Castelo qualquer um herda. O que fica é o que se conta: os feitos, os títulos, quem dormiu em paz por sua causa.',
        alvo: 'perfil',
        acao: 'Ver perfil'
    }
];
const conselhoConhecido = (id)=>CONSELHOS.some((c)=>c.id === id) || ORIENTACOES.some((o)=>o.id === id) || LENDAS.some((l)=>l.id === id);
const conselhoVisto = (w, id)=>w.story?.conselhos?.[id];
const conselhoUltimo = (w)=>Math.max(0, ...Object.values(w.story?.conselhos || {}));
function conselhoFala(w, c, x) {
    const t = Array.isArray(c.texto) ? c.texto[(Math.floor(w.t / 86400000) + c.id.length) % c.texto.length] : c.texto;
    return {
        id: c.id,
        tema: c.tema,
        rosto: typeof c.rosto === 'function' ? c.rosto(w, x) : c.rosto,
        urgente: !!c.urgente,
        texto: tratar(w, t(w, x)),
        alvo: c.alvo(w, x),
        acao: c.id === 'castelo_novo' ? CONSELHO_CASTELO[x[0]].acao : c.acao
    };
}
function conselhosAgora(w) {
    return !w.story || w.story.tutorial === 'ativo' ? [] : CONSELHOS.map((c)=>({
            c,
            x: c.quando(w)
        })).filter((o)=>o.x).map((o)=>conselhoFala(w, o.c, o.x));
}
const orientacoesAbertas = (w)=>ORIENTACOES.filter((o)=>w.levels[0] >= o.de && w.levels[0] <= o.ate && (!o.se || o.se(w)));
const lendaFala = (w, l)=>({
        id: l.id,
        tema: 'Lembrança',
        rosto: 'neutra',
        urgente: false,
        texto: tratar(w, l.texto),
        alvo: '',
        acao: ''
    });
const orientaFala = (w, o)=>({
        id: o.id,
        tema: o.tema,
        rosto: 'determinada',
        urgente: false,
        texto: tratar(w, o.texto),
        alvo: o.alvo,
        acao: o.acao
    });
const lendasAbertas = (w)=>LENDAS.filter((l)=>w.levels[0] >= (l.de || 1) && w.levels[0] <= (l.ate || MAX_LEVEL));
const CONSELHO_FATO = new Set([
    'atacados',
    'derrota',
    'vitoria',
    'castelo_novo',
    'estudo_feito'
]);
const DICA_TEMA = {
    identidade: 'Reinado',
    inventario: 'Itens',
    missoes: 'Missões',
    tropas: 'Tropas',
    recursos: 'Recursos',
    aceleracao: 'Itens',
    protecao: 'Defesa',
    pesquisa: 'Pesquisa',
    marchas: 'Marchas',
    busca: 'Exploração',
    aliancas: 'Alianças'
};
const dicaFala = (w, d)=>({
        id: d.id,
        tema: DICA_TEMA[d.ajuda] || 'Reinado',
        rosto: d.rosto,
        urgente: false,
        texto: tratar(w, d.texto),
        alvo: d.alvo,
        acao: d.acao
    });
const conselhoDesde = (w, lista)=>w.t - Math.max(-Infinity, ...lista.map((o)=>conselhoVisto(w, o.id) ?? -Infinity));
function conselhosPendentes(w) {
    const x = w.story;
    if (!x || x.tutorial === 'ativo' || x.semDicas) return [];
    const chave = (f)=>f.alvo ? f.tema + '|' + f.alvo : f.id, usadas = new Set(), alvos = new Set(), sai = [];
    for (const h of x.historico || [])if (h.a && w.t - h.t < CONSELHO_RITMO.eventoMs) {
        usadas.add(h.k + '|' + h.a);
        alvos.add(h.a);
    }
    const entra = (f, fato = false)=>{
        const k = chave(f);
        if (usadas.has(k) && !fato) return;
        usadas.add(k);
        if (f.alvo) alvos.add(f.alvo);
        sai.push(f);
    };
    for (const c of CONSELHOS){
        if (x.soEssencial && !c.essencial) continue;
        const v = conselhoVisto(w, c.id);
        if (v !== undefined && w.t - v < (c.repeteMs ?? CONSELHO_RITMO.repeteMs)) continue;
        const q = c.quando(w);
        if (q) entra(conselhoFala(w, c, q), c.urgente || CONSELHO_FATO.has(c.id));
    }
    if (x.soEssencial) return sai;
    const lida = (x.historico || []).find((h)=>dicaConhecida(h.id));
    let lote = lida && w.t - lida.t < CONSELHO_RITMO.dicaMs ? 0 : CONSELHO_RITMO.dicas;
    for (const d of STORY.dicas)if (lote > 0 && !x.feitos.includes(d.id) && !alvos.has(d.alvo) && STORY_DICA[d.id](w)) {
        entra(dicaFala(w, d));
        lote--;
    }
    const o = conselhoDesde(w, ORIENTACOES) >= CONSELHO_RITMO.orientaMs && orientacoesAbertas(w).find((o)=>conselhoVisto(w, o.id) === undefined);
    if (o) entra(orientaFala(w, o));
    const l = conselhoUltimo(w) && w.t - conselhoUltimo(w) >= CONSELHO_RITMO.orientaMs && conselhoDesde(w, LENDAS) >= CONSELHO_RITMO.lendaMs && lendasAbertas(w).find((l)=>conselhoVisto(w, l.id) === undefined);
    if (l) entra(lendaFala(w, l));
    return sai;
}
function validConselhos(x) {
    return !!x && typeof x === 'object' && !Array.isArray(x) && Object.entries(x).every(([k, v])=>conselhoConhecido(k) && Number.isSafeInteger(v) && v >= 0);
}
const validConselhoMarcos = (x)=>!!x && typeof x === 'object' && !Array.isArray(x) && Object.entries(x).every(([k, v])=>[
            'castelo',
            'estudo'
        ].includes(k) && Array.isArray(v) && v.length === 2 && v.every((n)=>Number.isSafeInteger(n) && n >= 0));
const dicaConhecida = (id)=>STORY.dicas.some((d)=>d.id === id);
const validHistorico = (x)=>Array.isArray(x) && x.length <= CONSELHO_RITMO.historico && x.every((h)=>h && (conselhoConhecido(h.id) || dicaConhecida(h.id)) && Number.isSafeInteger(h.t) && h.t >= 0 && typeof h.x === 'string' && h.x.length <= 220 && [
            h.k,
            h.a
        ].every((v)=>v === undefined || typeof v === 'string' && v.length <= 60));
function conselhoMarcar(s, id) {
    const d = STORY.dicas.find((d)=>d.id === id);
    check(d || conselhoConhecido(id), 'INVALID');
    const c = CONSELHOS.find((c)=>c.id === id), o = ORIENTACOES.find((o)=>o.id === id), l = LENDAS.find((l)=>l.id === id), x = c?.quando(s), f = d ? dicaFala(s, d) : c ? x && conselhoFala(s, c, x) : o ? orientaFala(s, o) : l && lendaFala(s, l);
    if (f) s.story.historico = [
        {
            id,
            t: s.t,
            x: f.texto.slice(0, 220),
            k: f.tema,
            a: f.alvo
        },
        ...(s.story.historico || []).filter((h)=>h.id !== id)
    ].slice(0, CONSELHO_RITMO.historico);
    if (d) storyMark(s, id);
    else s.story.conselhos = {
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
        ir: 'marcha:' + primeiroPosto(s).join(','),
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
    const v = storyView(s), passo = s.story?.tutorial === 'ativo' ? storySituacao(s) : null, licao = passo ? null : storyObjetivo(s);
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
            ir: falta && licao && licao.passo.startsWith(c.id + ':') && !licao.alvo.startsWith('fila') ? licao.alvo : falta?.lote !== undefined ? 'lote:' + falta.lote : 'mapa',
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
        ir: 'marcha:' + primeiroPosto(s).join(','),
        acao: 'Ir'
    });
    if (s.region.clan < 0 && s.levels[0] >= 2) add('aliancas', {
        id: 'entrar',
        titulo: 'Entre em uma aliança',
        detalhe: 'Opcional: ajuda em obras e reforços',
        ir: 'alianca',
        acao: 'Ver alianças'
    });
    if (s.levels[0] >= RULES.legado.castelo) {
        const l = s.legado, ativo = l?.ate > s.t, max = RULES.legado.etapas * RULES.legado.projetos.length;
        add('desenvolvimento', {
            id: 'legado',
            titulo: 'Legado do reino',
            detalhe: ativo ? RULES.legado.projetos[l.i].nome + ' em serviço' : 'Financie uma obra para os próximos sete dias',
            atual: sum(l?.obras || []),
            alvo: max,
            ir: 'legado',
            acao: 'Ver obras'
        });
    }
    if (s.human && s.region.clan >= 0 && governors(s).filter((b)=>b.human).length >= RULES.alianca.mutirao.minimo) {
        const m = mutirao(s, s), c = RULES.alianca.mutirao;
        add('aliancas', {
            id: 'mutirao',
            titulo: 'Mutirão das guildas',
            detalhe: m.ativo ? 'Ajuda ampliada em pesquisa e cura' : 'Juntem contribuições de ' + c.minimo + ' casas nesta semana',
            atual: Math.min(c.minimo, m.n),
            alvo: c.minimo,
            ir: 'alianca',
            acao: 'Ver aliança'
        });
    }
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
        id: "inicio",
        titulo: "Primeiros passos",
        arte: "medal_city",
        ir: "missoes",
        acao: "Ver jornada",
        texto: ()=>[
                "Siga os objetivos de Sir Aldric. Recolha a produção e confira os requisitos antes de ampliar o castelo."
            ]
    },
    {
        id: "economia",
        titulo: "Economia",
        arte: "medal_collect",
        ir: "recursos",
        acao: "Ver produção",
        texto: ()=>[
                "Compare produção e consumo das tropas antes de treinar. O excedente dos itens vai para a reserva da mochila. Confira o estoque antes de pedir ajuda emergencial."
            ]
    },
    {
        id: "combate",
        titulo: "Combate",
        arte: "medal_target",
        ir: "mapa",
        acao: "Ver mapa",
        texto: ()=>[
                "Confira a previsão, as perdas e os leitos livres. Atacar outro reino pode encerrar sua proteção. Leia o aviso da ordem antes de partir."
            ]
    },
    {
        id: "hospital",
        titulo: "Hospital",
        arte: "item_heal3600",
        ir: "hospital",
        acao: "Ver hospital",
        texto: ()=>[
                "Confira os leitos antes de sair. Feridos precisam de cura para voltar à tropa. Confira o custo e o prazo antes de iniciar."
            ]
    },
    {
        id: "equipamento",
        titulo: "Equipamentos",
        arte: "item_armor",
        ir: "forja",
        acao: "Abrir Ferraria",
        texto: ()=>[
                "Guarde as peças da mochila no arsenal. Na Ferraria, confira os atributos e equipe a peça no comandante."
            ]
    },
    {
        id: "vip",
        titulo: "VIP",
        arte: "medal_crown",
        ir: "vip",
        acao: "Ver benefícios",
        texto: ()=>[
                "Os pontos definem seu nível. Confira o prazo ativo e a janela de conclusão grátis. O botão aparece nas filas elegíveis quando resta pouco tempo."
            ]
    },
    {
        id: "eventos",
        titulo: "Eventos",
        arte: "medal_event",
        ir: "eventos",
        acao: "Ver eventos",
        texto: ()=>[
                "Confira o prazo e as metas de cada evento. Resgate os prêmios disponíveis antes da virada do ciclo."
            ]
    },
    {
        id: "loja",
        titulo: "Loja Real",
        arte: "loja_cesta",
        ir: "loja",
        acao: "Visitar loja",
        texto: ()=>[
                "Selecione o produto, confira quantidade, saldo final e cotas antes de confirmar. Abrir uma oferta não faz uma compra. Pagamentos reais estão desligados."
            ]
    },
    {
        id: "moeda",
        titulo: "Moeda Real",
        arte: "moeda_real",
        ir: "loja:recompensas",
        acao: "Ver recompensas",
        texto: ()=>[
                "Resgate moedas em conquistas e eventos elegíveis. Elas não podem ser transferidas. Consulte os lançamentos no extrato da carteira."
            ]
    },
    {
        id: "cosmeticos",
        titulo: "Cosméticos",
        arte: "medal_crown",
        ir: "perfil",
        acao: "Ver perfil",
        texto: ()=>[
                "Retrato, moldura e brasão identificam seu reino. Teste a prévia antes de equipar. Aparências não aumentam o poder militar."
            ]
    },
    {
        id: "seguranca",
        titulo: "Segurança",
        arte: "item_shield8",
        ir: "perfil",
        acao: "Ver perfil",
        texto: ()=>[
                "Não compartilhe dados pessoais no chat. Use bloqueio e denúncia em caso de abuso. Exporte a partida nos ajustes antes de trocar de aparelho. Desinstalar apaga os dados locais."
            ]
    },
    {
        id: "faq",
        titulo: "Perguntas frequentes",
        arte: "busca_lupa",
        ir: "mochila",
        acao: "Ver mochila",
        texto: ()=>[
                "Sumiu uma carga? Confira a reserva. Sem vigor? Aguarde a recuperação ou consulte os contratos. Um acelerador não aparece? Confira o tipo da fila e o saldo do item."
            ]
    },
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
        id: 'territorio',
        titulo: 'Névoa e território',
        arte: 'medal_map',
        ir: 'lote:0',
        acao: 'Ver castelo',
        texto: ()=>[
                'A cidade se abre em três partes. ' + REGIOES[0].nome + ': desde o início. ' + REGIOES[1].nome + ': castelo ' + REGIOES[1].castelo + '. ' + REGIOES[2].nome + ': castelo ' + REGIOES[2].castelo + '.',
                'No recinto cabem uma construção de cada tipo e as segundas unidades de fazenda, serraria e tenda. Nada do que o castelo exige antes do nível ' + REGIOES[1].castelo + ' fica sem lugar.',
                'Construção de partida antiga que estava sob a névoa veio para o recinto. Se faltou lote, ela divide o de outra do mesmo tipo, com nível e produção inteiros, e ganha lote próprio quando a região abrir.'
            ]
    },
    {
        id: 'construcoes',
        titulo: 'Castelo e construções',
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
        titulo: 'Exército e hospital',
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
                'Você pode chamar uma coluna de volta a qualquer momento. O relatório chega pelo correio.',
                'Toque numa tropa em marcha para ver composição, carga e hora de chegada. Dali você acelera, ergue o estandarte, muda o destino ou manda recuar de onde ela está.'
            ]
    },
    {
        id: 'busca',
        titulo: 'Busca do reino',
        arte: 'busca_lupa',
        ir: 'busca',
        acao: 'Abrir busca',
        texto: ()=>[
                'No mapa, o botão Buscar encontra criaturas, covis, chefes, acampamentos, recursos, castelos e marcos. Escolha o nível exato ou uma faixa, a dificuldade, a província e a distância.',
                'Localizar leva a câmera até o alvo e o destaca. As setas passam ao próximo da lista.',
                'A busca nunca envia tropa: a marcha só sai quando você confirma.'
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
                'Perto da sua cidade há alvos fáceis e difíceis, na medida da sua força. O nível de cada criatura é o mesmo para todo mundo e não muda depois que ela aparece. Os troféus viram materiais e itens no pavilhão.'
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
                'Poções recuperam até ' + VIGOR.maximo + ', com limite de ' + VIGOR.pocaoPorDia + ' pontos por dia.'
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
                'Só um estudo por vez. Comece pelo que alivia o recurso que mais falta.',
                'São ' + ACADEMIA.length + ' estudos em seis árvores. A ficha de cada um mostra o que falta e leva direto ao requisito.'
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
        titulo: 'Inventário e correio',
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
    if (s.carteira !== undefined && (rival || !validCarteira(s.carteira))) return false;
    if (s.post !== undefined && (rival || !validPost(s.post))) return false;
    if (s.avisoEscudo !== undefined && !Number.isSafeInteger(s.avisoEscudo)) return false;
    if (!validPosto(s) || !validaLegado(s) || !Array.isArray(s.jobs) || !validVigor(s) || !validCaca(s) || !bot && !validCacadas(s)) return false;
    try {
        const nat = (n)=>Number.isSafeInteger(n) && n >= 0;
        if (!s || !Array.isArray(s.bots) || (bot ? s.bots.length !== 0 : !lugaresOk(s.bots.length + 1)) || !s.bots.every((b)=>valid(b, true) && b.next > s.t)) return false;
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
        if (!validIa(s) || !s.fora && (!Array.isArray(s.base) || s.base.length !== 2 || !s.base.every((n)=>nat(n) && n < size))) return false;
        if (!bot && !validPositions(s)) return false;
        let cup = s.cup;
        const lugares = bot ? cup?.totals?.length : s.bots.length + 1;
        if (!cup || !nat(cup.start) || cup.start > s.t || !Array.isArray(cup.entries) || !Array.isArray(cup.attempts) || !Array.isArray(cup.totals) || !lugaresOk(lugares) || cup.totals.length !== lugares || !cup.totals.every(nat) || ![
            cup.owner,
            cup.winner,
            ...cup.entries,
            ...cup.attempts
        ].every((i)=>Number.isInteger(i) && i >= -1 && i < lugares)) return false;
        if (!validImperial(s, bot)) return false;
        if (!bot) {
            let ids = governors(s).flatMap((b)=>b.estates.lands.map((d)=>String(d.p)));
            if (new Set(ids).size !== ids.length) return false;
        }
        if (!bot && s.bots.some((b)=>b.t > s.t)) return false;
        if (!bot && cup.towers !== undefined && !(Array.isArray(cup.towers) && cup.towers.length === 2 && cup.towers.every((t, p)=>nat(t.since) && Number.isInteger(t.owner) && t.owner >= -1 && t.owner < lugares && (t.owner < 0 || governors(s)[t.owner].jobs.some((j)=>j.action === 'capital' && j.kind === 'hold' && j.post === p + 1))))) return false;
        if (!bot && cup.owner >= 0 && !governors(s)[cup.owner].jobs.some((j)=>j.action === 'capital' && j.kind === 'hold' && !j.post)) return false;
        if (!s.region || !mutiraoValido(s.region.mutirao, s.t) || !(s.region.clan === -1 || Number.isSafeInteger(s.region.clan) && s.region.clan >= 0) || !Object.keys(district(0)).every((k)=>[
                'xp',
                'talents',
                'gear'
            ].includes(k) ? Array.isArray(s.region[k]) && s.region[k].length === 4 && s.region[k].every(nat) : k === 'points' || k === 'tech' || k === 'clan' || nat(s.region[k])) || s.region.points.length !== 2 || !s.region.points.every(nat) || !(s.region.given === undefined || nat(s.region.given)) || ![
            'golpe',
            'queda',
            'reparo'
        ].every((k)=>s.region[k] === undefined || nat(s.region[k])) || !(s.region.tech === undefined || s.region.tech.length === 2 && s.region.tech.every((c)=>c.length === 2 && c.every((v)=>nat(v) && v <= 20))) || s.region.breach > wallMax(s) || s.region.talents.some((v)=>v > talentLimit(s))) return false;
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
                    if (recovered || !raw || raw.branch === undefined || raw.traps === undefined || raw.tier === undefined || raw.held === undefined || raw.stockCarry === undefined || t - raw.t >= 60000 || layoutAdded || raw.vip?.versao !== s.vip?.versao || !!raw.perfil !== !!s.perfil || !!raw.carteira !== !!s.carteira || raw.story?.versao !== s.story?.versao || raw.cityLayoutRevision !== CITY_LAYOUT_REVISION || raw.economyRevision !== ECONOMY.revision || raw.lordXP === undefined || raw.activity?.dayLevel === undefined || raw.schema !== 3 || raw.mapRevision !== mapRevision || raw.inventory === undefined || raw.audit === undefined || raw.dailyNext === undefined || raw.dailyStep === undefined || raw.activity === undefined || raw.strategy === undefined || raw.court === undefined || raw.royalRole === undefined || raw.imperialHistory === undefined || raw.cup?.lastDispatch === undefined || raw.cup?.events === undefined || v !== s.v || replace || raw.bots.some((b, i)=>b.next !== s.bots[i].next || b.v !== s.bots[i].v)) {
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
