const chai = require('chai');
const sinonChai = require('sinon-chai');

// Adds readable spy assertions: expect(spy).to.have.been.calledOnce, calledWith(...), ...
chai.use(sinonChai);
