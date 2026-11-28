import stagePainted from '../assets/scene/stage-painted.jpg'
import propTree from '../assets/scene/prop-tree.jpg'
import propSnowman from '../assets/scene/prop-snowman.jpg'
import propGifts from '../assets/scene/prop-gifts.jpg'
import { AuroraCanvas } from './AuroraCanvas'
import { Snowfall } from './Snowfall'

export function Atmosphere() {
  return (
    <div className="stage" aria-hidden>
      <div className="stage-painted" style={{ backgroundImage: `url(${stagePainted})` }} />
      <AuroraCanvas />
      <img className="illust prop-tree-img prop-tree-l" src={propTree} alt="" />
      <img className="illust prop-tree-img prop-tree-r" src={propTree} alt="" />
      <img className="illust prop-snowman-img" src={propSnowman} alt="" />
      <img className="illust prop-gifts-img" src={propGifts} alt="" />
      <div className="stage-ground-soft" />
      <Snowfall />
      <div className="stage-vignette" />
      <div className="stage-frame" />
    </div>
  )
}
