const salidasSalasMapa = {
    dino: { x: 350, y: 208 },
    sustentabilidad: { x: 538, y: 565 },
    energia: { x: 770, y: 500 },
    biodiversidad: { x: 552, y: 721 }
};

const capasMapa = {
    suelo: 4,
    edificios: 5,
    indicadores: 6
};

class EscenaJuego extends Phaser.Scene {
    constructor() {
        super({ key: 'EscenaJuego' });
    }

    init(data) {
        this.ignoreEscape = Boolean(data && data.ignoreEscape);
        let pos = (data && data.posInicial) ? data.posInicial : null;
        // Mapeo retrocompatible si una escena regresa con coordenadas del mapa antiguo
        if (pos) {
            if ((pos.x === 710 && pos.y === 560) || (pos.x === 810 && pos.y === 535)) {
                pos = salidasSalasMapa.biodiversidad;
            } else if ((pos.x === 725 && (pos.y === 460 || pos.y === 465)) || (pos.x === 900 && pos.y === 455)) {
                pos = salidasSalasMapa.energia;
            } else if ((pos.x === 512 && pos.y === 510) || (pos.x === 540 && pos.y === 535)) {
                pos = salidasSalasMapa.sustentabilidad;
            } else if ((pos.x === 312 && (pos.y === 190 || pos.y === 135)) || (pos.x === 320 && pos.y === 180)) {
                pos = salidasSalasMapa.dino;
            } else if (pos.x > 1024 || pos.y > 800) {
                if (pos.x >= 1500) {
                    pos = salidasSalasMapa.energia;
                } else if (pos.x >= 1200) {
                    pos = salidasSalasMapa.biodiversidad;
                } else if (pos.x >= 600) {
                    pos = salidasSalasMapa.sustentabilidad;
                } else {
                    pos = salidasSalasMapa.dino;
                }
            }
        }
        this.posInicial = pos;
        this.avatarKey = (data && data.avatarKey) ? data.avatarKey : (localStorage.getItem('muchbits-avatar') || 'user_male');
    }

    preload() {
        // Cargar mapa y salas de la carpeta pictures/mapa
        this.load.image('mapa_fondo', 'pictures/mapa/mapa_prin.png');
        this.load.image('arbol_mapa', 'pictures/mapa/arbol_mapa.png');
        this.load.image('sala_dino_img', 'pictures/mapa/Sala Dino.png');
        this.load.image('sala_a_img', 'pictures/mapa/Sala A.png');
        this.load.image('sala_b_img', 'pictures/mapa/Sala B.png');
        this.load.image('sala_c_img', 'pictures/mapa/Sala C.png');

        if (!this.textures.exists(`avatar-${this.avatarKey}`)) {
            this.load.spritesheet(`avatar-${this.avatarKey}`, `pictures/${this.avatarKey}.png`, {
                frameWidth: 256,
                frameHeight: 256
            });
        }
    }

    create() {
        this.iniciarMusicaMapa();
        this.events.once('shutdown', () => this.detenerMusicaMapa());
        this.events.once('destroy', () => this.detenerMusicaMapa());

        // Dimensiones reducidas del nuevo mapa según requerimiento: 1024 x 800
        const anchoMundo = 1024;
        const altoMundo = 800;

        let startX = (this.posInicial && this.posInicial.x) ? this.posInicial.x : 100;
        let startY = (this.posInicial && this.posInicial.y) ? this.posInicial.y : 400;

        this.ultimaPosSegura = { x: startX, y: startY };
        this.enPortal = false;

        this.physics.world.setBounds(0, 0, anchoMundo, altoMundo);
        this.cameras.main.setBounds(0, 0, anchoMundo, altoMundo);

        // Fondo del mapa con caminos y cercas integrados.
        this.add.image(anchoMundo / 2, altoMundo / 2, 'mapa_fondo')
            .setDisplaySize(anchoMundo, altoMundo)
            .setDepth(0);

        // =========================================================================
        // SALAS / EDIFICIOS (Imágenes de pictures/mapa)
        // =========================================================================

        // 1. SALA SBEEL DINOSAURIOS (Arco de piedra al norte)
        const edificioDino = this.add.image(350, 110, 'sala_dino_img')
            .setDisplaySize(244, 130)
            .setDepth(capasMapa.edificios);
        this.add.text(edificioDino.x, edificioDino.y - 67, 'SALA SBEEL DINOSAURIOS', {
            fontSize: '11px',
            fill: '#ffffff',
            fontStyle: 'bold',
            fontFamily: 'Arial',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(capasMapa.indicadores);

        // 2. SALA DESARROLLO SUSTENTABLE (Plataformas flotantes)
        const edificioC = this.add.image(524, 389, 'sala_c_img')
            .setDisplaySize(280, 216)
            .setDepth(capasMapa.edificios);
        this.add.text(524, 270, 'SALA C\nDESARROLLO SUSTENTABLE', { // SALA C
            fontSize: '10px',
            fill: '#ffffff',
            fontStyle: 'bold',
            fontFamily: 'Arial',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(capasMapa.indicadores);
        for (let nivel = 1; nivel <= 3; nivel++) {
            const completado = localStorage.getItem(`muchbits-sustentable-nivel-${nivel}-completado`) === '1';
            this.add.text(524 + (nivel - 2) * 36, 245, '★', {
                fontSize: '24px',
                color: completado ? '#ffc400' : '#626b77',
                fontStyle: 'bold',
                fontFamily: 'Arial, sans-serif',
                stroke: '#18202b',
                strokeThickness: 4
            }).setOrigin(0.5).setDepth(capasMapa.indicadores);
        }

        // 3. SALA DE ENERGÍA (Presa hidroeléctrica al este)
        const edificioB = this.add.image(874, 400, 'sala_b_img')
            .setDisplaySize(180, 208)
            .setDepth(capasMapa.edificios);
        this.add.text(edificioB.x, edificioB.y - 115, 'SALA B\nENERGÍA', { // SALA B
            fontSize: '10px',
            fill: '#ffffff',
            fontStyle: 'bold',
            fontFamily: 'Arial',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(capasMapa.indicadores);

        // 4. Sala A (Biodiversidad / Pabellón Jaguar al sur)
        const edificioA = this.add.image(700, 670, 'sala_a_img')
            .setDisplaySize(204, 194)
            .setDepth(capasMapa.edificios);
        this.add.text(edificioA.x, edificioA.y + 108, 'SALA A: BIODIVERSIDAD', {
            fontSize: '10px',
            fill: '#ffffff',
            fontStyle: 'bold',
            fontFamily: 'Arial',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(capasMapa.indicadores);

        // =========================================================================
        // COLISIONES SÓLIDAS PARA LOS EDIFICIOS Y LA CERCA
        // =========================================================================
        const colisionDino = this.add.zone(edificioDino.x, edificioDino.y + 8, 232, 96);
        this.physics.add.existing(colisionDino, true);

        const colisionC = this.add.zone(edificioC.x + 10, edificioC.y + 20, 220, 180);
        this.physics.add.existing(colisionC, true);

        const colisionB = this.add.zone(edificioB.x + 15, edificioB.y, 136, 192);
        this.physics.add.existing(colisionB, true);

        const colisionA = this.add.zone(edificioA.x, edificioA.y + 29, 172, 126);
        this.physics.add.existing(colisionA, true);

        this.edificiosGroup = this.physics.add.staticGroup([
            colisionDino,
            colisionC,
            colisionB,
            colisionA,
            ...this.crearColisionesCerca(anchoMundo, altoMundo)
        ]);
        this.crearArbolesMapa();

        // =========================================================================
        // ZONAS DE PORTAL (Entradas a los minijuegos)
        // =========================================================================
        this.salas = this.physics.add.staticGroup();

        this.crearPortal(edificioDino.x, edificioDino.y + 52, 13, 'Sbeel Dinosaurios', salidasSalasMapa.dino); //( x, y, radio, nombre, salida)
        this.crearPortal(edificioC.x + 14, edificioC.y + 110, 15, 'SUSTENTABILIDAD', salidasSalasMapa.sustentabilidad);
        this.crearPortal(edificioB.x - 67, edificioB.y + 7, 13, 'ENERGÍA (Presa)', salidasSalasMapa.energia);
        this.crearPortal(596, 721, 14, 'BIODIVERSIDAD', salidasSalasMapa.biodiversidad);

        // Animaciones del avatar (Fila 0: abajo, Fila 1: arriba, Fila 2: izquierda, Fila 3: derecha)
        const avatarTexKey = `avatar-${this.avatarKey}`;
        const frameDerecha = 12;
        const frameIzquierda = 8;
        if (this.anims.exists('avatar-abajo')) this.anims.remove('avatar-abajo');
        if (this.anims.exists('avatar-arriba')) this.anims.remove('avatar-arriba');
        if (this.anims.exists('avatar-izquierda')) this.anims.remove('avatar-izquierda');
        if (this.anims.exists('avatar-derecha')) this.anims.remove('avatar-derecha');

        this.anims.create({ key: 'avatar-abajo', frames: this.anims.generateFrameNumbers(avatarTexKey, { start: 0, end: 3 }), frameRate: 8, repeat: -1 });
        this.anims.create({ key: 'avatar-arriba', frames: this.anims.generateFrameNumbers(avatarTexKey, { start: 4, end: 7 }), frameRate: 8, repeat: -1 });
        this.anims.create({ key: 'avatar-izquierda', frames: this.anims.generateFrameNumbers(avatarTexKey, { start: frameIzquierda, end: frameIzquierda + 3 }), frameRate: 8, repeat: -1 });
        this.anims.create({ key: 'avatar-derecha', frames: this.anims.generateFrameNumbers(avatarTexKey, { start: frameDerecha, end: frameDerecha + 3 }), frameRate: 8, repeat: -1 });

        // Jugador
        this.jugador = this.physics.add.sprite(startX, startY, avatarTexKey, 0);
        this.jugador.setDisplaySize(65, 70); // MODIFICAMOS EL TAMAÑO DEL AVATAR (ANCHO, ALTO)
        this.jugador.body.setSize(120, 176, true);
        this.jugador.setCollideWorldBounds(true);
        this.jugador.play('avatar-abajo');
        this.actualizarArbolesMapa(0, 0);
        this.cameras.main.startFollow(this.jugador, true, 0.08, 0.08);

        this.physics.add.collider(this.jugador, this.edificiosGroup);
        this.physics.add.overlap(this.jugador, this.salas, this.entrarAAnuncioPortal, null, this);

        this.teclado = this.input.keyboard.createCursorKeys();
        this.teclaESC = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.teclaENTER = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.teclaS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
        this.teclaN = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.N);

        this.textoPortal = this.add.text(512, 400, '', {
            fontSize: '22px',
            fill: '#fff',
            backgroundColor: '#000',
            padding: { x: 20, y: 20 },
            align: 'center',
            fontFamily: 'Arial',
            stroke: '#000',
            strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0).setVisible(false).setDepth(10);

        this.add.text(10, 10, 'Presiona [ESC] para volver al Menú principal', {
            fontSize: '13px',
            fill: '#ffffff',
            backgroundColor: '#111111',
            padding: { x: 6, y: 4 },
            fontFamily: 'Arial'
        }).setScrollFactor(0).setDepth(10);

        this.textoCoordenadas = this.add.text(512, 12, `X: ${startX} | Y: ${startY}`, {
            fontSize: '13px',
            fill: '#ffffff',
            backgroundColor: '#111111',
            padding: { x: 10, y: 4 },
            fontFamily: 'Arial',
            fontStyle: 'bold'
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(10);

        let botonMenu = this.add.text(anchoMundo - 15, 12, 'VOLVER AL MENÚ', {
            fontSize: '14px',
            fill: '#ffffff',
            backgroundColor: '#c0392b',
            fontFamily: 'Arial',
            padding: { x: 10, y: 6 }
        }).setOrigin(1, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(10);

        botonMenu.on('pointerdown', () => {
            this.scene.stop('EscenaSbeelDinosaurios');
            this.scene.start('EscenaMenu');
        });

        botonMenu.on('pointerover', () => botonMenu.setStyle({ fill: '#f1c40f' }));
        botonMenu.on('pointerout', () => botonMenu.setStyle({ fill: '#ffffff' }));
    }

    crearArbolesMapa() {
        // Coordenadas de los pies del árbol y altura en píxeles del mundo.
        const ubicaciones = [
            [62, 152, 96], [160, 112, 80], [500, 116, 83],
            [611, 102, 76], [730, 124, 96], [870, 137, 101],
            [952, 264, 90], [61, 278, 81], [312, 408, 98],
            [71, 511, 102], [102, 665, 89], [206, 702, 79],
            [293, 681, 81], [551, 678, 77], [932, 620, 96],
            [863, 747, 80], [962, 756, 87]
        ];

        this.arbolesMapa = ubicaciones.map(([x, y, alto]) => {
            const arbol = this.add.image(x, y, 'arbol_mapa')
                .setOrigin(0.5, 0.95)
                .setDepth(this.profundidadEnSuelo(y));
            arbol.setScale(alto / arbol.height);

            // La copa permite el paso. El tronco conserva una base sólida.
            const tronco = this.add.zone(x, y - alto * 0.07, arbol.displayWidth * 0.24, alto * 0.14);
            this.edificiosGroup.add(tronco);
            return arbol;
        });
    }

    profundidadEnSuelo(y) {
        const alto = this.physics.world.bounds.height;
        return capasMapa.suelo + Phaser.Math.Clamp(y, 0, alto) / (alto + 1);
    }

    actualizarArbolesMapa(tiempo, delta) {
        const { x, y, body } = this.jugador;
        const pies = y + body.halfHeight;
        this.jugador.setDepth(this.profundidadEnSuelo(pies));

        const transicion = 1 - Math.exp(-delta / 85);
        this.arbolesMapa.forEach((arbol, indice) => {
            arbol.setRotation(Math.sin(tiempo / (680 + (indice % 4) * 75) + indice * 1.9) * 0.028);

            const bajoLaCopa = Math.abs(x - arbol.x) < arbol.displayWidth * 0.43 + body.halfWidth
                && pies > arbol.y - arbol.displayHeight * 0.9;
            const alpha = pies < arbol.y && bajoLaCopa ? 0.46 : 1;
            arbol.setAlpha(Phaser.Math.Linear(arbol.alpha, alpha, transicion));
        });
    }

    crearPortal(x, y, radio, nombre, salida) {
        const portal = this.add.zone(x, y, radio * 2, radio * 2);
        this.salas.add(portal);
        portal.body.setCircle(radio);
        portal.body.debugShowBody = false;
        portal.setData({ nombre, salida });

        this.add.circle(x, y, radio + 2, 0x102331, 0.65).setDepth(capasMapa.indicadores);
        this.add.circle(x, y, radio, 0x42d9ff, 0.25)
            .setStrokeStyle(2, 0xc9f7ff)
            .setDepth(capasMapa.indicadores);

        const pulso = this.add.circle(x, y, radio)
            .setStrokeStyle(2, 0x71e7ff)
            .setAlpha(0.8)
            .setDepth(capasMapa.indicadores);
        this.tweens.add({
            targets: pulso,
            scale: 1.65,
            alpha: 0,
            duration: 1500,
            repeat: -1
        });
    }

    crearColisionesCerca(anchoMundo, altoMundo) {
        const { width, height } = this.textures.get('mapa_fondo').getSourceImage();
        const escalaX = anchoMundo / width;
        const escalaY = altoMundo / height;
        // Un rectángulo por tramo de cerca en píxeles de mapa_prin.png.
        const tramos = [
            // Verticales
            [745, 139, 759, 218],
            [147, 208, 160, 351],
            [208, 325, 221, 434],
            [146, 434, 159, 543],
            [795, 458, 808, 567],
            [402, 558, 415, 737],
            [460, 561, 473, 634],
            // Horizontales
            [532, 139, 759, 174],
            [147, 208, 222, 243],
            [146, 509, 323, 543],
            [680, 351, 746, 386],
            [704, 459, 746, 494],
            [402, 701, 503, 737]
        ];

        return tramos.map(([izquierda, arriba, derecha, abajo]) => {
            const zona = this.add.zone(
                (izquierda + derecha) * escalaX / 2,
                (arriba + abajo) * escalaY / 2,
                (derecha - izquierda) * escalaX,
                (abajo - arriba) * escalaY
            );
            this.physics.add.existing(zona, true);
            return zona;
        });
    }

    update(tiempo, delta) {
        this.actualizarArbolesMapa(tiempo, delta);
        const enterTactil = window.mobileControls?.consume('enter');
        const escapeTactil = window.mobileControls?.consume('escape');

        if (this.textoCoordenadas && this.jugador) {
            let xInt = Math.round(this.jugador.x);
            let yInt = Math.round(this.jugador.y);
            this.textoCoordenadas.setText(`X: ${xInt} | Y: ${yInt}`);
        }

        if (this.enPortal) {
            this.jugador.setVelocity(0);

            const nombreSala = this.salaActual ? this.salaActual.getData('nombre').toUpperCase() : '';

            if (nombreSala === 'SBEEL DINOSAURIOS') {
                if (Phaser.Input.Keyboard.JustDown(this.teclaENTER) || enterTactil || Phaser.Input.Keyboard.JustDown(this.teclaS)) {
                    this.textoPortal.setVisible(false);
                    this.enPortal = false;
                    this.detenerMusicaMapa();
                    this.scene.sleep('EscenaJuego');
                    this.scene.launch('EscenaSbeelDinosaurios');
                } else if (Phaser.Input.Keyboard.JustDown(this.teclaESC) || escapeTactil || Phaser.Input.Keyboard.JustDown(this.teclaN)) {
                    this.textoPortal.setVisible(false);
                    this.enPortal = false;
                    this.reiniciarJugador();
                }
            } else if (nombreSala === 'BIODIVERSIDAD') {
                if (Phaser.Input.Keyboard.JustDown(this.teclaENTER) || enterTactil || Phaser.Input.Keyboard.JustDown(this.teclaS)) {
                    this.textoPortal.setVisible(false);
                    this.enPortal = false;
                    this.scene.start('EscenaBiodiversidad', {
                        avatarKey: this.avatarKey
                    });
                } else if (Phaser.Input.Keyboard.JustDown(this.teclaESC) || escapeTactil || Phaser.Input.Keyboard.JustDown(this.teclaN)) {
                    this.textoPortal.setVisible(false);
                    this.enPortal = false;
                    this.reiniciarJugador();
                }
            } else if (nombreSala.includes('ENERGÍA') || nombreSala === 'B') {
                if (Phaser.Input.Keyboard.JustDown(this.teclaENTER) || enterTactil || Phaser.Input.Keyboard.JustDown(this.teclaS)) {
                    this.textoPortal.setVisible(false);
                    this.enPortal = false;
                    this.scene.start('EscenaEnergia', {
                        avatarKey: this.avatarKey
                    });
                } else if (Phaser.Input.Keyboard.JustDown(this.teclaESC) || escapeTactil || Phaser.Input.Keyboard.JustDown(this.teclaN)) {
                    this.textoPortal.setVisible(false);
                    this.enPortal = false;
                    this.reiniciarJugador();
                }
            } else if (nombreSala.includes('SUSTENTAB') || nombreSala === 'C') {
                if (Phaser.Input.Keyboard.JustDown(this.teclaENTER) || enterTactil || Phaser.Input.Keyboard.JustDown(this.teclaS)) {
                    this.textoPortal.setVisible(false);
                    this.enPortal = false;
                    this.scene.start('EscenaSustentable', {
                        avatarKey: this.avatarKey,
                        origen: 'EscenaJuego'
                    });
                } else if (Phaser.Input.Keyboard.JustDown(this.teclaESC) || escapeTactil || Phaser.Input.Keyboard.JustDown(this.teclaN)) {
                    this.textoPortal.setVisible(false);
                    this.enPortal = false;
                    this.reiniciarJugador();
                }
            } else {
                if (Phaser.Input.Keyboard.JustDown(this.teclaENTER) ||
                    enterTactil ||
                    Phaser.Input.Keyboard.JustDown(this.teclaESC)) {
                    this.textoPortal.setVisible(false);
                    this.enPortal = false;
                    this.reiniciarJugador();
                }
            }
            return;
        }

        if (this.ignoreEscape) {
            if (!this.teclaESC.isDown) this.ignoreEscape = false;
        } else if (Phaser.Input.Keyboard.JustDown(this.teclaESC) || escapeTactil) {
            this.scene.stop('EscenaSbeelDinosaurios');
            this.scene.start('EscenaMenu');
            return;
        }

        let posPreviaX = this.jugador.x;
        let posPreviaY = this.jugador.y;
        this.jugador.setVelocity(0);

        const controlesTactiles = window.mobileControls;
        controlesTactiles?.consume('up');
        controlesTactiles?.consume('down');
        controlesTactiles?.consume('left');
        controlesTactiles?.consume('right');
        const izquierdaActiva = this.teclado.left.isDown || controlesTactiles?.isDown('left');
        const derechaActiva = this.teclado.right.isDown || controlesTactiles?.isDown('right');
        const arribaActivo = this.teclado.up.isDown || controlesTactiles?.isDown('up');
        const abajoActivo = this.teclado.down.isDown || controlesTactiles?.isDown('down');

        const vel = 170;
        if (izquierdaActiva) this.jugador.setVelocityX(-vel);
        else if (derechaActiva) this.jugador.setVelocityX(vel);

        if (arribaActivo) this.jugador.setVelocityY(-vel);
        else if (abajoActivo) this.jugador.setVelocityY(vel);

        if (this.jugador.body.velocity.x < 0) this.jugador.anims.play('avatar-izquierda', true);
        else if (this.jugador.body.velocity.x > 0) this.jugador.anims.play('avatar-derecha', true);
        else if (this.jugador.body.velocity.y < 0) this.jugador.anims.play('avatar-arriba', true);
        else if (this.jugador.body.velocity.y > 0) this.jugador.anims.play('avatar-abajo', true);
        else this.jugador.anims.stop();

        this.ultimaPosSegura.x = posPreviaX;
        this.ultimaPosSegura.y = posPreviaY;
    }

    entrarAAnuncioPortal(jugador, sala) {
        if (this.enPortal) return;

        this.enPortal = true;
        this.salaActual = sala;
        let destino = sala.getData('nombre');

        this.textoPortal.setText(
            `¡Sala ${destino} Detectada!\n\n` +
            `Presiona [ENTER] para Entrar\n` +
            `Presiona [ESC] para Salir`
        );
        this.textoPortal.setVisible(true);
    }

    reiniciarJugador() {
        let salida = this.salaActual
            ? this.salaActual.getData('salida')
            : { x: 100, y: 400 };

        this.jugador.x = salida.x;
        this.jugador.y = salida.y;
        this.ultimaPosSegura = { x: salida.x, y: salida.y };
        this.salaActual = null;
    }

    iniciarMusicaMapa() {
        const musicaExistente = this.sound.get('menu-intro');
        if (musicaExistente && musicaExistente.isPlaying) {
            this.musicaMapa = musicaExistente;
            return;
        }

        this.sound.stopByKey('menu-intro');
        this.musicaMapa = this.sound.add('menu-intro', { loop: true, volume: 0 });
        this.musicaMapa.play();

        this.musicaMapaVolumen = { valor: 0 };
        this.tweens.add({
            targets: this.musicaMapaVolumen,
            valor: 0.7,
            duration: 2600,
            ease: 'Sine.easeInOut',
            onUpdate: () => {
                if (this.musicaMapa) {
                    this.musicaMapa.setVolume(this.musicaMapaVolumen.valor);
                }
            }
        });
    }

    detenerMusicaMapa() {
        if (this.musicaMapa) {
            this.sound.stopByKey('menu-intro');
            this.musicaMapa.stop();
            this.musicaMapa = null;
        }
    }
}
