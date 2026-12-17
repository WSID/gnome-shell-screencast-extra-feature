/* common.js
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: GPL-2.0-or-later
 */

 import Gio from 'gi://Gio';

/**
 * Configuration for pipeline
 *
 * @property {string} id Name of configuration.
 * @property {string} videoPrepPipeline Video Preparation pipeline.
 * @property {?string} videoPrepDownsizePipeline Video Preparation pipeline for downsize, or null to use #videoPrepPipeline.
 * @property {string} videoPipeline Video encode pipeline.
 * @property {string} audioPipeline Audio encode pipeline.
 * @property {string} muxer Muxer pipeline.
 * @property {string} extension Extension of file name.
 */
export class PipelineConfigure {
    /**
     * @param {string} id Name of configuration.
     * @param {string} videoPrepPipeline Video Preparation pipeline.
     * @param {?string} videoPrepDownsizePipeline Video Preparation pipeline for downsize, or null to use #videoPrepPipeline.
     * @param {string} videoPipeline Video encode pipeline.
     * @param {string} audioPipeline Audio encode pipeline.
     * @param {string} muxer Muxer pipeline.
     * @param {string} extension Extension of file name.
     */
    constructor(
        id,
        videoPrepPipeline,
        videoPrepDownsizePipeline,
        videoPipeline,
        audioPipeline,
        muxer,
        extension
    ) {
        this.id = id;
        this.videoPrepPipeline = videoPrepPipeline;

        // conditional evaluates false for it to be null or empty.
        if (videoPrepDownsizePipeline) {
            this.videoPrepDownsizePipeline = videoPrepDownsizePipeline;
        } else {
            this.videoPrepDownsizePipeline = null;
        }

        this.videoPipeline = videoPipeline;
        this.audioPipeline = audioPipeline;
        this.muxer = muxer;
        this.extension = extension;
    }

    /**
     * Copy this instance.
     *
     * This is a shallow copy.
     *
     * @returns {PipelineConfigure} Copied instance.
     */
    copy() {
        return new PipelineConfigure(
            this.id,
            this.videoPrepPipeline,
            this.videoPrepDownsizePipeline,
            this.videoPipeline,
            this.audioPipeline,
            this.muxer,
            this.extension
        );
    }

    /**
     * Make pipeline string for given set of pipeline descriptions.
     *
     * @param {number} width Width of screen cast.
     * @param {number} height Height of screen cast.
     * @param {number} downsizeRatio Downsize ratio.
     * @param {?string} audioSource Audio Input as pipeline description.
     * @returns {string} A combined pipeline description.
     */
    makePipelineString(width, height, downsizeRatio, audioSource) {
        var videoSeg = null;
        let video = this.videoPipeline;
        let muxer = this.muxer;

        if (downsizeRatio != 1.00) {
            let videoPrep =
                this.videoPrepDownsizePipeline ||
                this.videoPrepPipeline;

            let downsizeWidth = Math.floor(width * downsizeRatio);
            let downsizeHeight = Math.floor(height * downsizeRatio);
            let downsizeCap =
                `video/x-raw(ANY),width=${downsizeWidth},height=${downsizeHeight}`

            videoSeg = `${videoPrep} ! ${downsizeCap} ! ${video} ! ${muxer} name=mux`;
        } else {
            let videoPrep = this.videoPrepPipeline;

            videoSeg = `${videoPrep} ! ${video} ! ${muxer} name=mux`;
        }
        if (audioSource === null) {

            // If we don't use audio, we can just use video segment only.

            return videoSeg;
        } else {

            // Put 3 segments as pipeline description string.
            //
            // As screen cast service will prepend and append video source and
            //    file sink.
            //
            // 1. video pipeline -> mux
            //    First segment will be prepend with video source.
            //
            // 2. audio source -> audio pipeline -> mux
            //
            // 3. mux
            //    Last segment will be append with file sink.

            let audio = this.audioPipeline;
            let audioSeg = `${audioSource} ! ${audio} ! mux.`;
            let muxerSeg = "mux.";

            return `${videoSeg} ${audioSeg} ${muxerSeg}`;
        }
    }

    /**
     * Get configuration list from settings key.
     *
     * @param {Gio.Settings} settings Setting to get configures.
     * @param {string} key Key.
     * @returns {PipelineConfigure[]} List of configures.
     */
    static listFromSettings(settings, key) {
        return settings
            .get_value(key)
            .recursiveUnpack()
            .map((tuple) => (new PipelineConfigure(...tuple)));
    }
}
