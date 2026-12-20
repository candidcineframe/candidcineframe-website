/* GLO online — product art (from Art.dc.html). */
window.GLOArt = class Art extends DCLogic {
  renderVals() {
    const k = this.props.kind ?? 'frame';
    const cells = [[110,54],[200,54],[110,162],[200,162]].map(([x,y]) => ({ x, y, cx: x+42, hy: y+44, body: 'M'+(x+12)+' '+(y+100)+' C'+(x+14)+' '+(y+70)+' '+(x+28)+' '+(y+64)+' '+(x+42)+' '+(y+64)+' C'+(x+56)+' '+(y+64)+' '+(x+70)+' '+(y+70)+' '+(x+72)+' '+(y+100)+' Z' }));
    return {
      accent: this.props.accent ?? '#FF5A45', soft: this.props.soft ?? '#FFE4DE',
      ink: this.props.ink ?? '#0E1A2B', tint: this.props.tint ?? '#F4F6FA',
      isFrame: k==='frame', isPassport: k==='passport', isPrints: k==='prints',
      isPortrait: k==='portrait', isGrad: k==='grad', isFamily: k==='family', isRestore: k==='restore', cells
    };
  }
}
