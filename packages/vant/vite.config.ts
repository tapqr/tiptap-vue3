import { libConfig } from '../../scripts/vite-lib.ts'
import pkg from './package.json' with { type: 'json' }

export default libConfig(pkg)
