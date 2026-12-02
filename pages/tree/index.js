const TAU = Math.PI * 2;

Page({
  data: { photoCount: 0 },

  onReady() {
    this.rotation = 0;
    this.photoImages = [];
    this.photoPaths = [];
    this.canvas = null;
    this.ctx = null;
    this.canvasWidth = 0;
    this.canvasHeight = 0;
    this.dpr = 1;
    this.touchX = 0;
    this.initCanvas();
  },

  initCanvas() {
    const query = wx.createSelectorQuery().in(this);
    query.select('#treeCanvas').fields({ node: true, size: true }).exec((res) => {
      const item = res && res[0];
      if (!item || !item.node) return;
      this.canvas = item.node;
      this.ctx = this.canvas.getContext('2d');
      this.canvasWidth = item.width;
      this.canvasHeight = item.height;
      this.dpr = wx.getSystemInfoSync().pixelRatio || 1;
      this.canvas.width = item.width * this.dpr;
      this.canvas.height = item.height * this.dpr;
      this.ctx.scale(this.dpr, this.dpr);
      this.drawTree();
    });
  },

  choosePhotos() {
    const remaining = 18 - this.photoPaths.length;
    if (remaining <= 0) {
      wx.showToast({ title: '最多放 18 张照片', icon: 'none' });
      return;
    }
    wx.chooseMedia({
      count: Math.min(remaining, 9),
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (result) => {
        const files = (result.tempFiles || []).filter((file) => file.tempFilePath);
        if (!files.length) return;
        const paths = files.map((file) => file.tempFilePath);
        this.photoPaths = this.photoPaths.concat(paths).slice(0, 18);
        this.setData({ photoCount: this.photoPaths.length });
        this.loadPhotoImages(paths);
      }
    });
  },

  openOriginal() {
    wx.navigateTo({ url: '/pages/original/index' });
  },

  loadPhotoImages(paths) {
    if (!this.canvas) return;
    let pending = paths.length;
    paths.forEach((path) => {
      const image = this.canvas.createImage();
      image.onload = () => {
        this.photoImages.push({ image, path });
        pending -= 1;
        if (pending === 0) this.drawTree();
      };
      image.onerror = () => {
        pending -= 1;
        if (pending === 0) this.drawTree();
      };
      image.src = path;
    });
  },

  clearPhotos() {
    this.photoImages = [];
    this.photoPaths = [];
    this.setData({ photoCount: 0 });
    this.drawTree();
  },

  saveImage() {
    if (!this.canvas) {
      wx.showToast({ title: '画面还在准备，请稍后再试', icon: 'none' });
      return;
    }
    wx.canvasToTempFilePath({
      canvas: this.canvas,
      fileType: 'png',
      success: (result) => {
        wx.saveImageToPhotosAlbum({
          filePath: result.tempFilePath,
          success: () => wx.showToast({ title: '已保存到相册', icon: 'success' }),
          fail: (error) => {
            const message = error && error.errMsg ? error.errMsg : '';
            if (/auth deny|authorize no response|auth denied/i.test(message)) {
              wx.showModal({
                title: '需要相册权限',
                content: '请允许保存图片到相册，再回来点击保存。',
                confirmText: '去设置',
                success: (modal) => {
                  if (modal.confirm) wx.openSetting({});
                }
              });
            } else {
              wx.showToast({ title: '保存失败，请重试', icon: 'none' });
            }
          }
        });
      },
      fail: () => wx.showToast({ title: '生成图片失败，请重试', icon: 'none' })
    }, this);
  },

  onTouchStart(event) {
    const touch = event.touches && event.touches[0];
    if (touch) this.touchX = touch.x;
  },

  onTouchMove(event) {
    const touch = event.touches && event.touches[0];
    if (!touch) return;
    this.rotation += (touch.x - this.touchX) * 0.012;
    this.touchX = touch.x;
    this.drawTree();
  },

  onTouchEnd() {},

  drawTree() {
    const ctx = this.ctx;
    const w = this.canvasWidth;
    const h = this.canvasHeight;
    if (!ctx || !w || !h) return;

    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#071a18');
    bg.addColorStop(0.58, '#10352b');
    bg.addColorStop(1, '#081b1a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    this.drawSnow(ctx, w, h);
    const cx = w / 2;
    const top = h * 0.13;
    const treeHeight = h * 0.68;
    const radius = Math.min(w * 0.39, h * 0.29);

    this.drawTreeSilhouette(ctx, cx, top, treeHeight, radius);
    this.drawTreeLights(ctx, cx, top, treeHeight, radius);
    this.drawPhotoFrames(ctx, cx, top, treeHeight, radius);
    this.drawStar(ctx, cx, top - 5, Math.max(13, w * 0.045));

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8e6ad';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('我们的圣诞树', cx, h * 0.075);
    ctx.fillStyle = 'rgba(255,245,216,0.82)';
    ctx.font = '13px sans-serif';
    ctx.fillText('添加照片 · 拖动屏幕旋转', cx, h * 0.88);
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.font = '12px sans-serif';
    ctx.fillText(this.photoImages.length ? `${this.photoImages.length} 张回忆挂在树上` : '把喜欢的照片挂上树吧', cx, h * 0.915);
  },

  drawSnow(ctx, w, h) {
    for (let i = 0; i < 48; i += 1) {
      const x = ((i * 83 + 21) % 997) / 997 * w;
      const y = ((i * 137 + 53) % 991) / 991 * h;
      const r = i % 5 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,236,188,0.75)' : 'rgba(226,247,239,0.55)';
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
  },

  drawTreeSilhouette(ctx, cx, top, treeHeight, radius) {
    const layers = 7;
    for (let i = 0; i < layers; i += 1) {
      const y = top + treeHeight * (0.14 + i * 0.115);
      const width = radius * (0.2 + i * 0.125);
      const layerH = treeHeight * 0.23;
      const shade = i % 2 ? '#1c7046' : '#25804c';
      ctx.beginPath();
      ctx.moveTo(cx, y - layerH * 0.58);
      ctx.lineTo(cx + width, y + layerH * 0.42);
      ctx.lineTo(cx + width * 0.67, y + layerH * 0.32);
      ctx.lineTo(cx + width * 0.82, y + layerH * 0.56);
      ctx.lineTo(cx, y + layerH * 0.3);
      ctx.lineTo(cx - width * 0.82, y + layerH * 0.56);
      ctx.lineTo(cx - width * 0.67, y + layerH * 0.32);
      ctx.lineTo(cx - width, y + layerH * 0.42);
      ctx.closePath();
      ctx.fillStyle = shade;
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    const trunkW = Math.max(20, radius * 0.19);
    ctx.fillStyle = '#80502f';
    ctx.fillRect(cx - trunkW / 2, top + treeHeight * 0.83, trunkW, treeHeight * 0.13);
  },

  drawTreeLights(ctx, cx, top, treeHeight, radius) {
    const lights = [];
    for (let i = 0; i < 72; i += 1) {
      const t = i / 72;
      const y = 0.18 + t * 0.68;
      const a = i * 2.399 + this.rotation;
      const r = radius * (1 - y) * 0.88;
      const x3 = Math.cos(a) * r;
      const z3 = Math.sin(a) * r;
      lights.push({ x3, z3, sy: top + y * treeHeight, y, z: z3 });
    }
    lights.sort((a, b) => a.z - b.z);
    lights.forEach((p, i) => {
      const x = cx + p.x3;
      const y = p.sy + p.z3 * 0.12;
      ctx.beginPath();
      ctx.fillStyle = i % 4 === 0 ? '#ffdb69' : i % 4 === 1 ? '#e96f70' : i % 4 === 2 ? '#8ddbd0' : '#fff0c2';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 9;
      ctx.arc(x, y, i % 3 === 0 ? 3.2 : 2.2, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  },

  drawPhotoFrames(ctx, cx, top, treeHeight, radius) {
    const count = this.photoImages.length;
    if (!count) return;
    const cards = [];
    this.photoImages.forEach((item, i) => {
      const y = 0.23 + (i / Math.max(1, count - 1)) * 0.58;
      const a = i * 2.4 + this.rotation;
      const r = radius * (1 - y) * 1.04;
      const x3 = Math.cos(a) * r;
      const z3 = Math.sin(a) * r;
      cards.push({ item, x: cx + x3, y: top + y * treeHeight + z3 * 0.12, z: z3, scale: 0.78 + ((z3 / radius) + 1) * 0.14 });
    });
    cards.sort((a, b) => a.z - b.z);
    cards.forEach((card) => {
      const cardW = Math.max(39, Math.min(58, this.canvasWidth * 0.145)) * card.scale;
      const cardH = cardW * 1.16;
      const x = card.x - cardW / 2;
      const y = card.y - cardH / 2;
      ctx.save();
      ctx.translate(card.x, card.y);
      ctx.rotate(Math.max(-0.13, Math.min(0.13, (card.x - cx) / radius * 0.12)));
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 9;
      ctx.fillStyle = '#fff6dc';
      ctx.fillRect(-cardW / 2 - 3, -cardH / 2 - 3, cardW + 6, cardH + 6);
      ctx.shadowBlur = 0;
      ctx.drawImage(card.item.image, -cardW / 2, -cardH / 2, cardW, cardH);
      ctx.strokeStyle = '#e8ca7b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-cardW / 2 - 2, -cardH / 2 - 2, cardW + 4, cardH + 4);
      ctx.restore();
    });
  },

  drawStar(ctx, cx, cy, outer) {
    const inner = outer * 0.46;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? outer : inner;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffe17c';
    ctx.shadowColor = '#ffd96b';
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
});
