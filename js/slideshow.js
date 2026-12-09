/**
 * Coppermine Photo Gallery
 *
 * v1.0 originally written by Gregory Demar
 *
 * @copyright  Copyright (c) 2003-2026 Coppermine Dev Team
 * @license	   GNU General Public License version 3 or later; see LICENSE
 *
 * js/slideshow.js
 * @since  1.6.40
 */
 
 /* globals $_, js_vars */
'use strict';

/**
 * This file contains dispalyimge.php specific javascript
 */

$_.ae(document, 'DOMContentLoaded', () => {

        /** set variable from php  */
        const Time    =   js_vars.Time;
        let pos     =   js_vars.position;
        const album   =   js_vars.album;
        const PiCount =   js_vars.Pic_count;
        let Pid     =   js_vars.Pid;
        const cat     =   js_vars.cat;
        const run_slideshow = js_vars.run_slideshow;
        let Title   =   '';

        /** create a Image object */
        const i = new Image();
     
        /** implement ajax call to get pic url and title */
        const loadImage = (j) => {
        	fetch('displayimage.php?ajax_show=1&pos='+j+'&album='+album)
        	.then(resp => resp.json())
        	.then(data => {	console.log(data);
                i.src   = data.url;
                Title   = data.title;
                Pid     = data.pid;
        	});
        };

        /**  next pic view and keeping hold the previous pitcure ID */
        let PidTemp = Pid;
        let timer   = '';
        
        /** start the slideshow */
        if (PiCount>1) {
            runSlideShow();
        }
            
        /** set time to run slideshow */
        function runSlideShow(){
         timer =    setTimeout( showNextSlide,Time);
        }
    
        function showNextSlide () {
            
            const slimg = $_.id('showImage');
            
             /** clear time out */
            clearTimeout(timer);
            
            /** now load a image */         
            pos = parseInt(pos) + 1;
            if (pos  == (PiCount)){ pos=0; }
            loadImage(pos);
                        
            var temp = i.src;
            
            i.onload = function() {
                
                slimg.classList.add('is-changing');

    setTimeout(() => {
      slimg.src = i.src;
		$_.id('title').innerHTML = Title;
		
      // 3. Wait for the new image to decode/load before transforming back
      slimg.onload = () => {
        slimg.classList.remove('is-changing');
      };
    }, 250); // Match the 0.4s CSS duration

                //if(i.complete){
//                $("#showImage").attr({
//                    src: i.src,
//                    title: Title,
//                    alt: "jQuery Logo",
//                    style: "display: none;"
//                }).fadeIn();

			//	$_.id('showImage').src = i.src;
			//		$_.id('showImage').style.display = 'block';
//                Object.assign(slimg, {
//                    src: i.src,
//                    title: Title,
//                    alt: 'jQuery Logo',
//                });
                
//                $_.id('title').innerHTML = Title;
                /** set Pid to temp */
                PidTemp = Pid; 

            
            //now set time to loaded image.
            runSlideShow();
            //}
        };
    }

    
    /** close the slide show and will load the current show imags details*/
    $_.ae('back-to', 'click', (e) => { 
        if (album != 'lastcom') {
            window.location = 'displayimage.php?album='+album+'&pid='+PidTemp+'#top_display_media' ;
        } else {
            window.location = 'displayimage.php?album='+album+'&cat='+cat+'&pid='+PidTemp+'&msg_id='+js_vars.msg_id+'&page='+js_vars.page+'#top_display_media' ;
        }
    });
});
