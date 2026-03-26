'use client'

import React, { JSX, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";


gsap.registerPlugin(ScrollTrigger)

type Iprops = {
  className?:string;
  children:JSX.Element
}
function ParallaxAnim(props:Iprops) {
  const {
    className='',
    children,
  } = props;

  const imgRef = useRef<HTMLDivElement | null>(null)
  const paralaxImgWrapper = useRef<HTMLDivElement | null>(null)
  const [dimensions, setDimensions] = useState({
    height: 0,
    width: 0
  })
  //GSAP starts here
  useEffect(() => {
    function handleResize() {
      setDimensions({
        height: window.innerHeight,
        width: window.innerWidth
      })
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => {
      window.removeEventListener("resize", handleResize)
    }
  }, [])

  useEffect(() => {
    const wrapperHeight = paralaxImgWrapper?.current?.offsetHeight || 0;
    const tragetParalaxImgWrapper = paralaxImgWrapper.current;
    let ctx
    if (tragetParalaxImgWrapper){
      const halfHeightOfWarapper = wrapperHeight / 2
      ctx= gsap.context(() => {
          const imgParalaxTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: tragetParalaxImgWrapper,
              start: 'top bottom', 
              end: 'bottom top',
              scrub: true,
              
              // markers: true,
            }
          })
          gsap.set(imgRef.current, {
            height: `${wrapperHeight + halfHeightOfWarapper}px`
          })
          imgParalaxTimeline.fromTo(
            imgRef.current,
            {
              y: 0,
            //   ease:'power2.out',
            },
            {
              y: `-${halfHeightOfWarapper}px`,
            //   ease:'power2.out',
            }
          )
        }, tragetParalaxImgWrapper);
    }
    ScrollTrigger.refresh(true);
    return () => {
      gsap.set(imgRef.current, {
        clearProps: "all"
      })
      ScrollTrigger.refresh(true);
    }
  }, [dimensions])
  return (
    <div className={`asspect-ratio-img overflow-hidden ${className}`} ref={paralaxImgWrapper}>
      <div className='ari-box' ref={imgRef}>
        <>
        {children}
        </>
      </div>
    </div>
  );
}

export default ParallaxAnim;
