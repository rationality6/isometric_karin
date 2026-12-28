import PhaserSceneTool from "./PhaserSceneTool";

import Tile from "./isometric/Tile";

class GameScene extends PhaserSceneTool {
  private cameraMoveSpeed: number = 6;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor() {
    super("GameScene");
  }

  create() {
    const logo = this.add.image(200, -200, "interpretLogoWithCat");
    logo.setDisplaySize(200, 60);

    this.cursors = this.input.keyboard.createCursorKeys();

    this.setCamera();
    const tiles = new Tile(this);
    tiles.setPlaceTiles();

    this.setZoomKeys()
    this.setIce()

    this.add.sprite(0, 0, 'sky').setDepth(-1)

    this.setDragCamera()

    this.karin = this.add.image(0, 83, "karin").setDepth(200).setScale(0.5)
      .setInteractive({ useHandCursor: true }); // 마우스 올리면 손가락 커서
    this.setKarinControl()
  }

  setCamera() {
    this.cameras.main
      .setBounds(-2048, -2048, 2048 * 2, 2048 * 2, true) // TODO what should this be?
      .centerOn(0, 50)
      .setZoom(1);
  }

  setZoomKeys() {
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A).on(
      "down",
      (key, event) => {
        console.log("a");
      },
      this
    );

    this.input.keyboard
      .addKey(Phaser.Input.Keyboard.KeyCodes.S)
      .on(
        "down",
        (key, event) => {
          console.log("s");
        },
        this
      );

    this.input.on("wheel", (pointer, gameObjects, deltaX, deltaY, deltaZ) => {
      if (deltaY > 0) {
        if (this.cameras.main.zoom > 0.25) {
          this.cameras.main.zoom -= 0.25;
        }
      } else if (deltaY < 0) {
        if (this.cameras.main.zoom < 2) {
          this.cameras.main.zoom += 0.25;
        }
      }
    });

  }

  setDragCamera() {
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown) return;

      const cam = this.cameras.main;
      // 이전 포인터 위치와의 차이만큼 카메라를 반대로 이동
      cam.scrollX -= (pointer.x - pointer.prevPosition.x) / cam.zoom;
      cam.scrollY -= (pointer.y - pointer.prevPosition.y) / cam.zoom;
    });
  }

  update() {
    const cam = this.cameras.main;
    // 줌 배율에 관계없이 일정한 속도로 이동하려면 speed를 zoom으로 나눕니다.
    const speed = this.cameraMoveSpeed / cam.zoom;

    if (this.cursors.left.isDown) {
      cam.scrollX -= speed;
    } else if (this.cursors.right.isDown) {
      cam.scrollX += speed;
    }

    if (this.cursors.up.isDown) {
      cam.scrollY -= speed;
    } else if (this.cursors.down.isDown) {
      cam.scrollY += speed;
    }
  }

  setIce() {
    const snowParticles = this.add.particles(-500, -500, 'karin', {
      x: { min: -200, max: 1000 }, // 화면 넓게 스폰 영역 설정
      y: -50,
      speedX: { min: 100, max: 200 },  // 우측으로 날리는 바람 속도 (대각선 핵심)
      speedY: { min: 150, max: 300 },  // 아래로 떨어지는 속도
      scale: { min: 0.2, max: 0.8 },   // 눈송이 크기 다양화
      alpha: { min: 0.3, max: 1.0 },   // 투명도 랜덤
      lifespan: 4000,                  // 유지 시간 (ms)
      frequency: 40,                   // 생성 주기
      blendMode: 'ADD'                 // 빛나는 효과 (선택 사항)
    });
  }

  setKarinControl() {
    // 카린 클릭 시 선택 토글
    this.karin.on("pointerdown", (pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation(); // 카린 뒤에 있는 타일이 같이 클릭되는 것 방지

      this.isKarinSelected = !this.isKarinSelected;

      if (this.isKarinSelected) {
        this.karin.setTint(0x00ff00); // 선택됨 표시 (초록빛)
      } else {
        this.karin.clearTint();       // 선택 해제
      }
    });

    // 화면의 다른 인터랙티브 오브젝트(타일) 클릭 시 이동
    this.input.on("gameobjectdown", (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      // 카린이 선택된 상태가 아니거나, 클릭한 게 카린 본인이면 무시
      if (!this.isKarinSelected || gameObject === this.karin) return;

      // 타일(이미지/스프라이트)의 좌표로 이동
      const target = gameObject as Phaser.GameObjects.Image;

      // 기존에 이동 중이던 트윈이 있다면 멈춤
      this.tweens.killTweensOf(this.karin);

      // 부드럽게 이동
      this.tweens.add({
        targets: this.karin,
        x: target.x,
        y: target.y - 20, // 아이소메트릭 타일 중앙보다 살짝 위에 서도록 Y값 보정 (필요에 따라 조절)
        duration: 400,    // 이동 시간 (0.4초)
        ease: "Power2",
        onComplete: () => {
          // 도착 후 선택 해제 (계속 선택 유지하고 싶으면 아래 두 줄 삭제)
          this.isKarinSelected = false;
          this.karin.clearTint();
        }
      });
    });
  }

}

export default GameScene;
