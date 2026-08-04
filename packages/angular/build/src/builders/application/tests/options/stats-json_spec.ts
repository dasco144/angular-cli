/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */

import { buildApplication } from '../../index';
import { APPLICATION_BUILDER_INFO, BASE_OPTIONS, describeBuilder } from '../setup';

describeBuilder(buildApplication, APPLICATION_BUILDER_INFO, (harness) => {
  describe('Option: "statsJson"', () => {
    it('should not generate a stats.json file when option is not set', async () => {
      harness.useTarget('build', {
        ...BASE_OPTIONS,
      });

      const { result } = await harness.executeOnce();
      expect(result?.success).toBeTrue();
      harness.expectFile('dist/stats.json').toNotExist();
    });

    it('should generate a stats.json file containing the esbuild metafile without an estimated transfer size when optimization is disabled', async () => {
      harness.useTarget('build', {
        ...BASE_OPTIONS,
        statsJson: true,
        optimization: false,
      });

      const { result } = await harness.executeOnce();
      expect(result?.success).toBeTrue();

      const content = await harness.readFile('dist/stats.json');
      const stats = JSON.parse(content);
      expect(stats.outputs).toBeDefined();

      const mainKey = Object.keys(stats.outputs).find((key) => key.endsWith('main.js'));
      expect(mainKey).toBeDefined();
      expect(stats.outputs[mainKey!].estimatedTransferSize).toBeUndefined();
    });

    it('should include a Brotli estimated transfer size for JS outputs when script optimization is enabled', async () => {
      harness.useTarget('build', {
        ...BASE_OPTIONS,
        statsJson: true,
        optimization: {
          scripts: true,
          styles: false,
          fonts: false,
        },
      });

      const { result } = await harness.executeOnce();
      expect(result?.success).toBeTrue();

      const content = await harness.readFile('dist/stats.json');
      const stats = JSON.parse(content);

      const mainKey = Object.keys(stats.outputs).find((key) => key.endsWith('main.js'));
      expect(mainKey).toBeDefined();
      const mainOutput = stats.outputs[mainKey!];
      expect(mainOutput.estimatedTransferSize).toBeGreaterThan(0);
      expect(mainOutput.estimatedTransferSize).toBeLessThanOrEqual(mainOutput.bytes);
    });
  });
});
