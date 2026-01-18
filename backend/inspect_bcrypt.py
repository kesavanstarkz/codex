import bcrypt, sys
print('file:', getattr(bcrypt,'__file__',None))
print('has __about__', hasattr(bcrypt,'__about__'))
print('has __version__', getattr(bcrypt,'__version__',None))
print('sample attrs:', [k for k in dir(bcrypt) if not k.startswith('_')][:200])
print('\nrepr module:', repr(bcrypt))
